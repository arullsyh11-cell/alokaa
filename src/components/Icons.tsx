import React from 'react';
import { RewardIconKey } from '../types/finance';

interface IconProps {
  className?: string;
  size?: number;
}

export const AlokaaLogo: React.FC<IconProps> = ({ className = '', size = 32 }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 64 64"
    fill="none"
    className={className}
    aria-hidden="true"
  >
    <defs>
      <linearGradient id="alokaa-bg" x1="8" y1="4" x2="56" y2="60" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#090A0D" />
        <stop offset="55%" stopColor="#1B1D23" />
        <stop offset="100%" stopColor="#31353E" />
      </linearGradient>
    </defs>
    <rect width="64" height="64" rx="16" fill="url(#alokaa-bg)" />
    <rect x="1" y="1" width="62" height="62" rx="15" stroke="rgba(255,255,255,0.24)" strokeWidth="1.5" />
    <path d="M18.5 16.5 A21 21 0 0 1 45.5 16.5" stroke="#FFFFFF" strokeWidth="4.6" strokeLinecap="round" />
    <path d="M51 24 A21 21 0 0 1 39 51.8" stroke="#A8ADB8" strokeWidth="4.6" strokeLinecap="round" />
    <path d="M25 51.8 A21 21 0 0 1 13 24" stroke="#E4E6EC" strokeWidth="4.6" strokeLinecap="round" />
    <path
      d="M23.5 43.5 L32 20.5 L40.5 43.5"
      stroke="#FFFFFF"
      strokeWidth="4"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <path d="M26.5 36.5 L37.5 36.5" stroke="#D1D5DE" strokeWidth="3.2" strokeLinecap="round" />
  </svg>
);

export const DashboardNavIcon: React.FC<IconProps> = ({ className = '', size = 21 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
    <rect x="3" y="4.5" width="18" height="15" rx="4" stroke="currentColor" strokeWidth="1.85" />
    <path d="M3.5 9.5H20.5" stroke="currentColor" strokeWidth="1.85" />
    <path d="M7.5 14.5H11.5" stroke="currentColor" strokeWidth="1.85" strokeLinecap="round" />
  </svg>
);

export const RewardNavIcon: React.FC<IconProps> = ({ className = '', size = 21 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
    <path
      d="M12 3.2A8.8 8.8 0 1 0 20.8 12"
      stroke="currentColor"
      strokeWidth="1.85"
      strokeLinecap="round"
    />
    <path
      d="M12 3.2V12H20.8A8.8 8.8 0 0 0 12 3.2Z"
      stroke="currentColor"
      strokeWidth="1.85"
      strokeLinejoin="round"
    />
  </svg>
);

export const SettingsNavIcon: React.FC<IconProps> = ({ className = '', size = 21 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
    <circle cx="12" cy="8.2" r="3.4" stroke="currentColor" strokeWidth="1.85" />
    <path
      d="M5.2 19.4C6.1 16.3 8.8 14.5 12 14.5C15.2 14.5 17.9 16.3 18.8 19.4"
      stroke="currentColor"
      strokeWidth="1.85"
      strokeLinecap="round"
    />
  </svg>
);

export const IncomeArrowIcon: React.FC<IconProps> = ({ className = '', size = 18 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
    <path d="M7 17L17 7" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
    <path d="M9.5 7H17V14.5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

export const ExpenseArrowIcon: React.FC<IconProps> = ({ className = '', size = 18 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
    <path d="M17 7L7 17" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
    <path d="M14.5 17H7V9.5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

export const TransferSwapIcon: React.FC<IconProps> = ({ className = '', size = 18 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
    <path d="M8.5 5.5V18.5M8.5 5.5L5.5 8.5M8.5 5.5L11.5 8.5" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" />
    <path d="M15.5 18.5V5.5M15.5 18.5L12.5 15.5M15.5 18.5L18.5 15.5" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

export const BellIcon: React.FC<IconProps> = ({ className = '', size = 19 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
    <path
      d="M6.5 16.5H17.5L16.3 14.3V10.5A4.3 4.3 0 0 0 7.7 10.5V14.3L6.5 16.5Z"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinejoin="round"
    />
    <path d="M10 18.5A2 2 0 0 0 14 18.5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
  </svg>
);

export const WalletIcon: React.FC<IconProps> = ({ className = '', size = 20 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
    <rect x="3.2" y="6" width="17.6" height="12.8" rx="3.2" stroke="currentColor" strokeWidth="1.8" />
    <path d="M15.5 11.2H20.8V14.2H15.5A1.5 1.5 0 0 1 15.5 11.2Z" stroke="currentColor" strokeWidth="1.8" />
    <path d="M6.5 6L15.2 3.8L16.2 6" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

export const CashVaultIcon: React.FC<IconProps> = ({ className = '', size = 20 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
    <rect x="3.5" y="4.5" width="17" height="15" rx="3.5" stroke="currentColor" strokeWidth="1.8" />
    <circle cx="12" cy="12" r="3.2" stroke="currentColor" strokeWidth="1.8" />
    <path d="M12 8.8V7.2M12 16.8V15.2M15.2 12H16.8M7.2 12H8.8" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
  </svg>
);

export const GiftRewardIcon: React.FC<IconProps> = ({ className = '', size = 20 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
    <rect x="3.8" y="9.2" width="16.4" height="3.6" rx="1.2" stroke="currentColor" strokeWidth="1.8" />
    <path d="M5.4 12.8V18.8A1.8 1.8 0 0 0 7.2 20.6H16.8A1.8 1.8 0 0 0 18.6 18.8V12.8" stroke="currentColor" strokeWidth="1.8" />
    <path d="M12 9.2V20.6" stroke="currentColor" strokeWidth="1.8" />
    <path d="M12 9.2H8.8A2.1 2.1 0 1 1 10.8 5.8L12 9.2Z" stroke="currentColor" strokeWidth="1.75" strokeLinejoin="round" />
    <path d="M12 9.2H15.2A2.1 2.1 0 1 0 13.2 5.8L12 9.2Z" stroke="currentColor" strokeWidth="1.75" strokeLinejoin="round" />
  </svg>
);

export const ChevronDownIcon: React.FC<IconProps> = ({ className = '', size = 18 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
    <path d="M6.5 9.5L12 15L17.5 9.5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

export const CheckIcon: React.FC<IconProps> = ({ className = '', size = 16 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
    <path d="M5.5 12.5L10 17L18.8 7.8" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

export const PlusIcon: React.FC<IconProps> = ({ className = '', size = 18 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
    <path d="M12 5.2V18.8M5.2 12H18.8" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" />
  </svg>
);

export const CloseIcon: React.FC<IconProps> = ({ className = '', size = 18 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
    <path d="M6.5 6.5L17.5 17.5M17.5 6.5L6.5 17.5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
  </svg>
);

export const TrashIcon: React.FC<IconProps> = ({ className = '', size = 17 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
    <path d="M4.5 7H19.5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
    <path d="M9.5 4.2H14.5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
    <path d="M6.8 7L7.6 19A1.8 1.8 0 0 0 9.4 20.6H14.6A1.8 1.8 0 0 0 16.4 19L17.2 7" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" />
  </svg>
);

export const BubbleChartIcon: React.FC<IconProps> = ({ className = '', size = 18 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
    <circle cx="9" cy="14" r="4.8" stroke="currentColor" strokeWidth="1.8" />
    <circle cx="16.4" cy="8.4" r="3.4" stroke="currentColor" strokeWidth="1.8" />
    <circle cx="17.2" cy="17" r="2.2" stroke="currentColor" strokeWidth="1.8" />
  </svg>
);

export const DonutChartIcon: React.FC<IconProps> = ({ className = '', size = 18 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
    <circle cx="12" cy="12" r="8.2" stroke="currentColor" strokeWidth="1.8" />
    <circle cx="12" cy="12" r="3.8" stroke="currentColor" strokeWidth="1.8" />
    <path d="M12 3.8V8.2M15.8 12H20.2" stroke="currentColor" strokeWidth="1.8" />
  </svg>
);

export const UploadIcon: React.FC<IconProps> = ({ className = '', size = 18 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
    <path d="M12 15.5V5.5M12 5.5L8 9.5M12 5.5L16 9.5" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" />
    <path d="M4.8 15.5V17.6A2.2 2.2 0 0 0 7 19.8H17A2.2 2.2 0 0 0 19.2 17.6V15.5" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" />
  </svg>
);

export const DownloadIcon: React.FC<IconProps> = ({ className = '', size = 18 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
    <path d="M12 5.5V15.5M12 15.5L8 11.5M12 15.5L16 11.5" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" />
    <path d="M4.8 15.5V17.6A2.2 2.2 0 0 0 7 19.8H17A2.2 2.2 0 0 0 19.2 17.6V15.5" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" />
  </svg>
);

export const InstallPwaIcon: React.FC<IconProps> = ({ className = '', size = 18 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
    <rect x="6" y="2.8" width="12" height="18.4" rx="2.8" stroke="currentColor" strokeWidth="1.8" />
    <path d="M10.5 18H13.5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
    <path d="M12 7.5V13.2M12 13.2L9.8 11M12 13.2L14.2 11" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

export const AlertCircleIcon: React.FC<IconProps> = ({ className = '', size = 18 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
    <circle cx="12" cy="12" r="8.8" stroke="currentColor" strokeWidth="1.8" />
    <path d="M12 8V12.6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
    <circle cx="12" cy="16" r="1.1" fill="currentColor" />
  </svg>
);

export const CameraPhotoIcon: React.FC<IconProps> = ({ className = '', size = 18 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
    <path
      d="M4.2 8.8A2.2 2.2 0 0 1 6.4 6.6H8.4L9.8 4.8H14.2L15.6 6.6H17.6A2.2 2.2 0 0 1 19.8 8.8V17A2.2 2.2 0 0 1 17.6 19.2H6.4A2.2 2.2 0 0 1 4.2 17V8.8Z"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinejoin="round"
    />
    <circle cx="12" cy="12.8" r="3.1" stroke="currentColor" strokeWidth="1.8" />
  </svg>
);

export const RewardCategoryIcon: React.FC<{ icon: RewardIconKey; size?: number; className?: string }> = ({
  icon,
  size = 20,
  className = '',
}) => {
  switch (icon) {
    case 'gadget':
      return (
        <svg width={size} height={size} viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
          <rect x="4.5" y="5" width="15" height="10.5" rx="2.2" stroke="currentColor" strokeWidth="1.8" />
          <path d="M2.8 18.5H21.2" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
        </svg>
      );
    case 'fashion':
      return (
        <svg width={size} height={size} viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
          <path
            d="M8.5 4.8L5 7.4L6.8 10.8L8.4 9.8V19.2H15.6V9.8L17.2 10.8L19 7.4L15.5 4.8C14.7 6.1 13.5 6.8 12 6.8C10.5 6.8 9.3 6.1 8.5 4.8Z"
            stroke="currentColor"
            strokeWidth="1.75"
            strokeLinejoin="round"
          />
        </svg>
      );
    case 'travel':
      return (
        <svg width={size} height={size} viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
          <rect x="5" y="7" width="14" height="12.5" rx="2.8" stroke="currentColor" strokeWidth="1.8" />
          <path d="M9.2 7V5.2A1.4 1.4 0 0 1 10.6 3.8H13.4A1.4 1.4 0 0 1 14.8 5.2V7" stroke="currentColor" strokeWidth="1.8" />
          <path d="M9.5 11V15.5M14.5 11V15.5" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
        </svg>
      );
    case 'kuliner':
      return (
        <svg width={size} height={size} viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
          <path d="M5.5 10.5H15.5V15A4.2 4.2 0 0 1 11.3 19.2H9.7A4.2 4.2 0 0 1 5.5 15V10.5Z" stroke="currentColor" strokeWidth="1.8" />
          <path d="M15.5 11.5H17.2A2.2 2.2 0 1 1 17.2 15.9H15.5" stroke="currentColor" strokeWidth="1.8" />
          <path d="M8.5 6.8V8.4M12 5.6V8.4" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
        </svg>
      );
    case 'hobi':
      return (
        <svg width={size} height={size} viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
          <path d="M7.5 15.2L15.2 7.5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
          <rect x="4" y="12.8" width="4.4" height="7.2" rx="1.5" transform="rotate(-45 4 12.8)" stroke="currentColor" strokeWidth="1.8" />
          <rect x="13.5" y="3.3" width="4.4" height="7.2" rx="1.5" transform="rotate(-45 13.5 3.3)" stroke="currentColor" strokeWidth="1.8" />
        </svg>
      );
    case 'kesehatan':
      return (
        <svg width={size} height={size} viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
          <path
            d="M12 19.4C12 19.4 4.8 14.9 4.8 9.6A4.1 4.1 0 0 1 12 7A4.1 4.1 0 0 1 19.2 9.6C19.2 14.9 12 19.4 12 19.4Z"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinejoin="round"
          />
          <path d="M12 9.8V13.8M10 11.8H14" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" />
        </svg>
      );
    case 'hadiah':
    default:
      return <GiftRewardIcon size={size} className={className} />;
  }
};

export const TransactionCategoryIcon: React.FC<{
  category: string;
  type: 'pemasukan' | 'pengeluaran' | 'alokasi';
  size?: number;
  className?: string;
}> = ({ category, type, size = 19, className = '' }) => {
  if (type === 'alokasi') {
    return <TransferSwapIcon size={size} className={className} />;
  }
  const lower = category.toLowerCase();
  if (lower.includes('makan') || lower.includes('kopi') || lower.includes('kuliner')) {
    return <RewardCategoryIcon icon="kuliner" size={size} className={className} />;
  }
  if (lower.includes('belanja') || lower.includes('fashion') || lower.includes('kebutuhan')) {
    return <RewardCategoryIcon icon="fashion" size={size} className={className} />;
  }
  if (lower.includes('transport') || lower.includes('liburan') || lower.includes('travel')) {
    return <RewardCategoryIcon icon="travel" size={size} className={className} />;
  }
  if (lower.includes('sehat') || lower.includes('kesehatan')) {
    return <RewardCategoryIcon icon="kesehatan" size={size} className={className} />;
  }
  if (lower.includes('reward') || lower.includes('hadiah')) {
    return <GiftRewardIcon size={size} className={className} />;
  }
  if (lower.includes('tabung')) {
    return <CashVaultIcon size={size} className={className} />;
  }
  if (type === 'pemasukan') {
    return <IncomeArrowIcon size={size} className={className} />;
  }
  return <WalletIcon size={size} className={className} />;
};
