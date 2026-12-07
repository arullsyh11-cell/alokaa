import React from 'react';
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
  const activeIndex = Math.max(
    0,
    NAV_ITEMS.findIndex((item) => item.id === activeTab)
  );

  return (
    <nav
      aria-label="Navigasi utama"
      className="fixed bottom-0 left-0 right-0 z-40 pointer-events-none flex justify-center px-4 pb-[max(0.85rem,env(safe-area-inset-bottom))] pt-2"
    >
      <div className="pointer-events-auto liquid-glass-light rounded-full p-1.5 w-full max-w-[360px]">
        <div className="relative grid grid-cols-3 items-center">
          {/* Pure GPU translateX sliding active pill (zero layoutId thrashing, 60fps on mobile) */}
          <span
            aria-hidden="true"
            style={{
              transform: `translate3d(${activeIndex * 100}%, 0, 0)`,
            }}
            className="pointer-events-none absolute top-0 bottom-0 left-0 w-1/3 rounded-full bg-gradient-to-b from-[#303440] to-[#20232B] shadow-[inset_0_1px_0.5px_rgba(255,255,255,0.22),0_6px_14px_rgba(20,22,28,0.22)] transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] will-change-transform"
          />

          {NAV_ITEMS.map(({ id, label, Icon }) => {
            const isActive = activeTab === id;
            return (
              <button
                key={id}
                type="button"
                onClick={() => onChangeTab(id)}
                aria-current={isActive ? 'page' : undefined}
                className={`liquid-press relative z-10 min-h-[48px] px-2 py-2 rounded-full flex items-center justify-center gap-1.5 text-[13px] font-semibold transition-colors ${
                  isActive ? 'text-white' : 'text-[#484C57] hover:text-[#1A1D24]'
                }`}
              >
                <span className="flex items-center justify-center shrink-0">
                  <Icon size={19} />
                </span>
                <span className="leading-none truncate">{label}</span>
              </button>
            );
          })}
        </div>
      </div>
    </nav>
  );
};
