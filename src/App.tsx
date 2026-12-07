import React, { Suspense, lazy, useEffect, useState } from 'react';
import { MotionConfig } from 'framer-motion';
import { useFinanceStore } from './store/useFinanceStore';
import { ActiveTab, PocketId } from './types/finance';
import { DashboardScreen } from './screens/DashboardScreen';
import { BottomNavbar } from './components/BottomNavbar';
import {
  AddRewardModal,
  ExpenseModal,
  IncomeModal,
  TransferModal,
} from './components/ActionModals';
import { AlertCircleIcon, AlokaaLogo } from './components/Icons';
import { LiquidButton } from './components/LiquidButton';

const RewardScreen = lazy(() =>
  import('./screens/RewardScreen').then((m) => ({ default: m.RewardScreen }))
);
const SettingsScreen = lazy(() =>
  import('./screens/SettingsScreen').then((m) => ({ default: m.SettingsScreen }))
);

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
}

export const App: React.FC = () => {
  const {
    state,
    metrics,
    isHydrating,
    storageError,
    dismissStorageError,
    retryHydrate,
    addIncome,
    addExpense,
    transferFunds,
    deleteTransaction,
    addRewardTarget,
    updateRewardPhoto,
    claimRewardTarget,
    deleteRewardTarget,
    updateProfile,
    updateSettings,
    exportBackupJson,
    importBackupJson,
    resetAllData,
  } = useFinanceStore();

  const [activeTab, setActiveTab] = useState<ActiveTab>('dashboard');
  const [incomeOpen, setIncomeOpen] = useState(false);
  const [expenseOpen, setExpenseOpen] = useState(false);
  const [transferConfig, setTransferConfig] = useState<{
    open: boolean;
    from: PocketId;
    destination: string;
  }>({ open: false, from: 'pegangan', destination: 'pocket:reward' });
  const [addRewardOpen, setAddRewardOpen] = useState(false);
  const [installPrompt, setInstallPrompt] = useState<BeforeInstallPromptEvent | null>(null);

  useEffect(() => {
    const handler = (event: Event) => {
      event.preventDefault();
      setInstallPrompt(event as BeforeInstallPromptEvent);
    };
    window.addEventListener('beforeinstallprompt', handler);
    return () => window.removeEventListener('beforeinstallprompt', handler);
  }, []);

  const handlePromptInstall = async () => {
    if (!installPrompt) return;
    await installPrompt.prompt();
    const choice = await installPrompt.userChoice;
    if (choice.outcome === 'accepted') {
      setInstallPrompt(null);
    }
  };

  const openTransfer = (from: PocketId = 'pegangan', destination = 'pocket:reward') => {
    setTransferConfig({ open: true, from, destination });
  };

  return (
    <MotionConfig reducedMotion="user">
      <div className="min-h-[100dvh] w-full flex justify-center sm:py-6 sm:px-4">
        {/* Responsive mobile-first PWA container (edge-to-edge on mobile, refined app shell on desktop) */}
        <div className="relative w-full sm:max-w-[440px] min-h-[100dvh] sm:min-h-[820px] sm:rounded-[38px] bg-[#F5F5F7] sm:shadow-[0_28px_72px_rgba(8,9,11,0.18)] sm:border sm:border-white/85 overflow-x-clip flex flex-col">
          {/* Storage Error State Banner (R-27) */}
          {storageError && (
            <div
              role="alert"
              className="z-50 bg-[#FCECEF] border-b border-[#F4C2CC] px-4 py-3 flex items-center justify-between gap-2 text-[12px] text-[#9E162E]"
            >
              <div className="flex items-center gap-2 min-w-0">
                <AlertCircleIcon size={16} className="shrink-0" />
                <span className="font-medium leading-snug">{storageError}</span>
              </div>
              <div className="flex items-center gap-1.5 shrink-0">
                <LiquidButton variant="ghost" size="sm" onClick={retryHydrate} className="min-h-[34px] px-2.5 text-[12px]">
                  Coba Lagi
                </LiquidButton>
                <LiquidButton variant="ghost" size="sm" onClick={dismissStorageError} className="min-h-[34px] px-2.5 text-[12px]">
                  Tutup
                </LiquidButton>
              </div>
            </div>
          )}

          {/* Loading State (R-27) */}
          <main className="flex-1 flex flex-col">
            {isHydrating ? (
              <div
                role="status"
                aria-live="polite"
                className="flex-1 hero-obsidian flex flex-col items-center justify-center p-8 text-center text-white"
              >
                <AlokaaLogo size={52} />
                <p className="mt-4 text-[15px] font-semibold">Memuat catatan keuangan Alokaa...</p>
                <p className="mt-1 text-[12px] text-neutral-300">Menyiapkan saldo pos dan target reward</p>
              </div>
            ) : (
              <Suspense
                fallback={
                  <div
                    role="status"
                    aria-live="polite"
                    className="flex-1 bg-[#F5F5F7] flex items-center justify-center p-8 text-[13px] font-medium text-[#525660]"
                  >
                    Membuka halaman...
                  </div>
                }
              >
                <div key={activeTab} className="flex-1 flex flex-col">
                  {activeTab === 'dashboard' && (
                    <DashboardScreen
                      state={state}
                      metrics={metrics}
                      onOpenIncome={() => setIncomeOpen(true)}
                      onOpenExpense={() => setExpenseOpen(true)}
                      onOpenTransfer={openTransfer}
                      onDeleteTransaction={deleteTransaction}
                      onGoProfile={() => setActiveTab('settings')}
                      onGoReward={() => setActiveTab('reward')}
                    />
                  )}

                  {activeTab === 'reward' && (
                    <RewardScreen
                      state={state}
                      metrics={metrics}
                      onOpenAddReward={() => setAddRewardOpen(true)}
                      onOpenTransfer={openTransfer}
                      onUpdateRewardPhoto={updateRewardPhoto}
                      onClaimReward={claimRewardTarget}
                      onDeleteReward={deleteRewardTarget}
                    />
                  )}

                  {activeTab === 'settings' && (
                    <SettingsScreen
                      state={state}
                      installPrompt={installPrompt}
                      onPromptInstall={handlePromptInstall}
                      onUpdateProfile={updateProfile}
                      onUpdateSettings={updateSettings}
                      onExportBackup={exportBackupJson}
                      onImportBackup={importBackupJson}
                      onResetAllData={resetAllData}
                    />
                  )}
                </div>
              </Suspense>
            )}
          </main>

          {/* 3-Button Floating Liquid Glass Bottom Navbar */}
          <BottomNavbar activeTab={activeTab} onChangeTab={setActiveTab} />

          {/* Interactive Modals */}
          <IncomeModal
            open={incomeOpen}
            onClose={() => setIncomeOpen(false)}
            defaultSplit={state.settings.defaultSplit}
            onSubmit={addIncome}
          />

          <ExpenseModal
            open={expenseOpen}
            onClose={() => setExpenseOpen(false)}
            balances={state.balances}
            defaultPocket={state.settings.defaultExpensePocket}
            onSubmit={addExpense}
          />

          <TransferModal
            open={transferConfig.open}
            onClose={() => setTransferConfig((prev) => ({ ...prev, open: false }))}
            balances={state.balances}
            activeRewards={metrics.activeRewards}
            initialFrom={transferConfig.from}
            initialDestination={transferConfig.destination}
            onSubmit={transferFunds}
          />

          <AddRewardModal
            open={addRewardOpen}
            onClose={() => setAddRewardOpen(false)}
            balances={state.balances}
            onSubmit={addRewardTarget}
          />
        </div>
      </div>
    </MotionConfig>
  );
};

export default App;
