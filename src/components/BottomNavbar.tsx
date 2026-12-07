import React from 'react';
import { motion } from 'framer-motion';
import { ActiveTab } from '../types/finance';
import { DashboardNavIcon, RewardNavIcon, SettingsNavIcon } from './Icons';

interface BottomNavbarProps {
  activeTab: ActiveTab;
  onChangeTab: (tab: ActiveTab) => void;
}

const NAV_ITEMS: { id: ActiveTab; label: string; Icon: React.FC<{ size?: number }> }[] = [
  { id: 'dashboard', label: 'Dashboard', Icon: DashboardNavIcon },
  { id: 'reward', label: 'Reward', Icon: RewardNavIcon },
  { id: 'settings', label: 'Pengaturan', Icon: SettingsNavIcon },
];

export const BottomNavbar: React.FC<BottomNavbarProps> = ({ activeTab, onChangeTab }) => {
  return (
    <nav
      aria-label="Navigasi utama"
      className="fixed bottom-0 left-0 right-0 z-40 pointer-events-none flex justify-center px-4 pb-[max(1rem,env(safe-area-inset-bottom))] pt-2"
    >
      <div className="pointer-events-auto liquid-glass-light rounded-full p-1.5 flex items-center gap-1.5 w-full max-w-[360px]">
        {NAV_ITEMS.map(({ id, label, Icon }) => {
          const isActive = activeTab === id;
          return (
            <motion.button
              key={id}
              type="button"
              onClick={() => onChangeTab(id)}
              aria-current={isActive ? 'page' : undefined}
              whileHover={{ scale: 1.03 }}
              whileTap={{ scale: 0.94 }}
              transition={{ type: 'spring', stiffness: 460, damping: 28 }}
              className={`relative flex-1 min-h-[48px] px-3 py-2 rounded-full flex items-center justify-center gap-2 text-[13px] font-semibold transition-colors ${
                isActive ? 'text-white' : 'text-[#50545F] hover:text-[#1D2028]'
              }`}
            >
              {isActive && (
                <motion.span
                  layoutId="alokaa-nav-pill"
                  transition={{ type: 'spring', stiffness: 420, damping: 30 }}
                  className="absolute inset-0 rounded-full bg-[#242730] shadow-[0_6px_16px_rgba(24,26,32,0.22)]"
                  aria-hidden="true"
                />
              )}
              <span className="relative z-10 flex items-center justify-center">
                <Icon size={20} />
              </span>
              <span className="relative z-10 leading-none">{label}</span>
            </motion.button>
          );
        })}
      </div>
    </nav>
  );
};
