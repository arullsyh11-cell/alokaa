import React, { useMemo, useRef, useState } from 'react';
import {
  AnimatePresence,
  motion,
  PanInfo,
  useMotionValue,
  useTransform,
} from 'framer-motion';
import {
  AlokaaLogo,
  BellIcon,
  CashVaultIcon,
  CheckIcon,
  ExpenseArrowIcon,
  GiftRewardIcon,
  IncomeArrowIcon,
  TransactionCategoryIcon,
  TransferSwapIcon,
  TrashIcon,
  WalletIcon,
} from '../components/Icons';
import { LiquidButton } from '../components/LiquidButton';
import { DropdownOption, LiquidDropdown } from '../components/LiquidDropdown';
import { LiquidModal } from '../components/LiquidModal';
import { FinanceState, PocketId, Transaction } from '../types/finance';
import { POCKET_META } from '../store/useFinanceStore';
import {
  formatFullDateTime,
  formatHeroBalanceParts,
  formatPercent,
  formatRelativeDate,
  formatRupiah,
  getInitials,
} from '../utils/format';

interface DashboardScreenProps {
  state: FinanceState;
  metrics: {
    totalBalance: number;
    totalRewardPool: number;
    allocatedInRewards: number;
    monthlyIncome: number;
    monthlyExpense: number;
  };
  onOpenIncome: () => void;
  onOpenExpense: () => void;
  onOpenTransfer: (from?: PocketId, dest?: string) => void;
  onDeleteTransaction: (id: string) => void;
  onGoProfile: () => void;
  onGoReward: () => void;
}

type FocusScope = 'total' | PocketId;
type FilterType = 'all' | 'pemasukan' | 'pengeluaran' | 'alokasi';

const TX_FILTER_OPTIONS: DropdownOption<FilterType>[] = [
  { value: 'all', label: 'Semua' },
  { value: 'pemasukan', label: 'Pemasukan' },
  { value: 'pengeluaran', label: 'Pengeluaran' },
  { value: 'alokasi', label: 'Alokasi Pos' },
];

const CARD_ORDER: PocketId[] = ['pegangan', 'tabungan', 'reward'];

interface SwipeableWalletCardProps {
  pocket: PocketId;
  cardIndex: number;
  balance: number;
  sharePercent: number;
  totalBalance: number;
  numberFormat: 'full' | 'compact';
  onCommitSwipe: (dir: -1 | 1, startX: number) => void;
  onKeyboardStep: (step: -1 | 1) => void;
}

interface ExitingCardState {
  id: string;
  pocket: PocketId;
  cardIndex: number;
  balance: number;
  sharePercent: number;
  dir: -1 | 1;
  startX: number;
}

const SwipeableWalletCard: React.FC<SwipeableWalletCardProps> = ({
  pocket,
  cardIndex,
  balance,
  sharePercent,
  totalBalance,
  numberFormat,
  onCommitSwipe,
  onKeyboardStep,
}) => {
  const dragX = useMotionValue(0);
  const rotate = useTransform(dragX, [-180, 0, 180], [-8, 0, 8]);
  const didDragRef = useRef(false);

  const handleDragStart = () => {
    didDragRef.current = true;
  };

  const handleDragEnd = (_event: MouseEvent | TouchEvent | PointerEvent, info: PanInfo) => {
    const swipedLeft = info.offset.x < -45 || info.velocity.x < -260;
    const swipedRight = info.offset.x > 45 || info.velocity.x > 260;
    if (swipedLeft) {
      onCommitSwipe(-1, dragX.get());
    } else if (swipedRight) {
      onCommitSwipe(1, dragX.get());
    }
    setTimeout(() => {
      didDragRef.current = false;
    }, 60);
  };

  const handleClick = () => {
    if (didDragRef.current) return;
    onCommitSwipe(-1, 0);
  };

  const handleKeyDown = (event: React.KeyboardEvent<HTMLButtonElement>) => {
    if (event.key === 'ArrowLeft') {
      event.preventDefault();
      onCommitSwipe(-1, 0);
    } else if (event.key === 'ArrowRight') {
      event.preventDefault();
      onKeyboardStep(-1);
    }
  };

  return (
    <motion.button
      type="button"
      initial={{ y: -14, scale: 0.95, opacity: 0.78 }}
      animate={{ y: 0, scale: 1, opacity: 1 }}
      transition={{ type: 'spring', stiffness: 360, damping: 28 }}
      drag="x"
      dragConstraints={{ left: 0, right: 0 }}
      dragElastic={0.75}
      style={{ x: dragX, rotate, touchAction: 'pan-y' }}
      onDragStart={handleDragStart}
      onDragEnd={handleDragEnd}
      onClick={handleClick}
      onKeyDown={handleKeyDown}
      whileTap={{ scale: 0.985 }}
      aria-label={`Kartu pos ${POCKET_META[pocket].label}. Geser ke kiri atau kanan atau ketuk untuk beralih antar pos dana.`}
      className="liquid-card-layer liquid-sheen absolute inset-x-0 top-[28px] z-30 h-[126px] w-full rounded-[24px] px-5 py-4 text-left text-white select-none cursor-grab active:cursor-grabbing flex flex-col justify-between"
    >
      <div className="flex items-center justify-between">
        <span className="text-[12px] font-semibold text-neutral-200">
          {POCKET_META[pocket].label}
        </span>
        <span className="text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-white/14 text-neutral-100 tabular-nums">
          {cardIndex + 1} / 3
        </span>
      </div>

      <div className="flex items-end justify-between gap-2">
        <div className="min-w-0">
          <p className="text-[20px] font-bold tracking-tight tabular-nums text-white truncate">
            {formatRupiah(balance, numberFormat)}
          </p>
          <p className="text-[12px] text-neutral-300 mt-0.5 truncate">
            {totalBalance > 0
              ? `${formatPercent(sharePercent)} dari total saldo · Geser atau ketuk`
              : 'Geser ke samping atau ketuk ganti pos'}
          </p>
        </div>
        <div className="flex items-center gap-1.5 opacity-95 shrink-0">
          <AlokaaLogo size={26} />
        </div>
      </div>
    </motion.button>
  );
};

interface NotificationItem {
  id: string;
  title: string;
  body: string;
  tag: string;
  actionLabel?: string;
  onAction?: () => void;
}

export const DashboardScreen: React.FC<DashboardScreenProps> = ({
  state,
  metrics,
  onOpenIncome,
  onOpenExpense,
  onOpenTransfer,
  onDeleteTransaction,
  onGoProfile,
  onGoReward,
}) => {
  const [focusScope, setFocusScope] = useState<FocusScope>('total');
  const [activeCardIdx, setActiveCardIdx] = useState(0);
  const [exitingCards, setExitingCards] = useState<ExitingCardState[]>([]);
  const [filterType, setFilterType] = useState<FilterType>('all');
  const [showAllTx, setShowAllTx] = useState(false);
  const [selectedTx, setSelectedTx] = useState<Transaction | null>(null);
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [summaryOpen, setSummaryOpen] = useState(false);

  const activeCardPocket = CARD_ORDER[activeCardIdx];

  const heroAmount = useMemo(() => {
    if (focusScope === 'total') return metrics.totalBalance;
    if (focusScope === 'reward') return metrics.totalRewardPool;
    return state.balances[focusScope];
  }, [focusScope, metrics.totalBalance, metrics.totalRewardPool, state.balances]);

  const heroLabel = useMemo(() => {
    if (focusScope === 'total') return 'Total Saldo';
    return POCKET_META[focusScope].label;
  }, [focusScope]);

  const heroParts = formatHeroBalanceParts(heroAmount, state.settings.numberFormat);

  const activePocketBalance =
    activeCardPocket === 'reward' ? metrics.totalRewardPool : state.balances[activeCardPocket];
  const activePocketShare =
    metrics.totalBalance > 0 ? (activePocketBalance / metrics.totalBalance) * 100 : 0;

  const filteredTransactions = useMemo(() => {
    if (filterType === 'all') return state.transactions;
    return state.transactions.filter((tx) => tx.type === filterType);
  }, [state.transactions, filterType]);

  const visibleTransactions = showAllTx ? filteredTransactions : filteredTransactions.slice(0, 5);

  const handleCommitSwipe = (dir: -1 | 1, startX: number) => {
    const leavingId = `${activeCardPocket}-${Date.now()}`;
    const leavingSnapshot: ExitingCardState = {
      id: leavingId,
      pocket: activeCardPocket,
      cardIndex: activeCardIdx,
      balance: activePocketBalance,
      sharePercent: activePocketShare,
      dir,
      startX,
    };

    setExitingCards((prev) => [...prev.slice(-1), leavingSnapshot]);
    const nextIdx = (activeCardIdx + 1) % CARD_ORDER.length;
    setActiveCardIdx(nextIdx);
    setFocusScope(CARD_ORDER[nextIdx]);
  };

  const handleKeyboardStep = (step: -1 | 1) => {
    const nextIdx = (activeCardIdx + step + CARD_ORDER.length) % CARD_ORDER.length;
    setActiveCardIdx(nextIdx);
    setFocusScope(CARD_ORDER[nextIdx]);
  };

  // Real notifications derived strictly from actual user state (zero fabricated items)
  const notifications = useMemo<NotificationItem[]>(() => {
    const items: NotificationItem[] = [];
    const activeRewards = state.rewards.filter((r) => !r.claimedAt);

    activeRewards.forEach((rw) => {
      if (rw.targetAmount > 0 && rw.allocatedAmount >= rw.targetAmount) {
        items.push({
          id: `claim-${rw.id}`,
          title: `Target "${rw.name}" tercapai`,
          body: `Dana ${formatRupiah(rw.allocatedAmount)} sudah memenuhi target dan siap diklaim.`,
          tag: 'Siap Diklaim',
          actionLabel: 'Buka Reward',
          onAction: () => {
            setNotificationsOpen(false);
            onGoReward();
          },
        });
      }
    });

    if (state.balances.reward > 0) {
      items.push({
        id: 'unallocated-reward',
        title: 'Dana Reward siap dialokasikan',
        body: `Ada ${formatRupiah(state.balances.reward)} di pos Dana Reward yang belum dimasukkan ke target spesifik.`,
        tag: 'Pengingat Alokasi',
        actionLabel: 'Alokasikan',
        onAction: () => {
          setNotificationsOpen(false);
          const firstActive = activeRewards[0];
          onOpenTransfer('reward', firstActive ? `reward:${firstActive.id}` : 'pocket:tabungan');
        },
      });
    }

    const nearestReward = activeRewards
      .filter((r) => r.allocatedAmount < r.targetAmount)
      .sort(
        (a, b) =>
          (a.targetAmount - a.allocatedAmount) - (b.targetAmount - b.allocatedAmount)
      )[0];

    if (nearestReward) {
      const remaining = nearestReward.targetAmount - nearestReward.allocatedAmount;
      const pct = Math.min(100, (nearestReward.allocatedAmount / nearestReward.targetAmount) * 100);
      items.push({
        id: `progress-${nearestReward.id}`,
        title: `Target terdekat: ${nearestReward.name}`,
        body: `Progres ${formatPercent(pct)}, kurang ${formatRupiah(remaining)} lagi untuk tercapai.`,
        tag: 'Progres Target',
        actionLabel: 'Lihat Target',
        onAction: () => {
          setNotificationsOpen(false);
          onGoReward();
        },
      });
    }

    if (state.transactions.length > 0) {
      const latest = state.transactions[0];
      const prefix = latest.type === 'pemasukan' ? '+' : latest.type === 'pengeluaran' ? '-' : '';
      items.push({
        id: `latest-${latest.id}`,
        title: 'Catatan transaksi terbaru',
        body: `${latest.title} (${prefix}${formatRupiah(latest.amount)}) · ${formatRelativeDate(latest.date)}`,
        tag: 'Aktivitas',
      });
    }

    return items;
  }, [state.balances.reward, state.rewards, state.transactions, onGoReward, onOpenTransfer]);

  const actionableCount = notifications.filter(
    (n) => n.tag === 'Siap Diklaim' || n.tag === 'Pengingat Alokasi'
  ).length;

  const pocketCards = [
    {
      id: 'pegangan' as PocketId,
      label: 'Pegangan',
      amount: state.balances.pegangan,
      Icon: WalletIcon,
    },
    {
      id: 'tabungan' as PocketId,
      label: 'Tabungan Cash',
      amount: state.balances.tabungan,
      Icon: CashVaultIcon,
    },
    {
      id: 'reward' as PocketId,
      label: 'Dana Reward',
      amount: metrics.totalRewardPool,
      Icon: GiftRewardIcon,
    },
  ];

  return (
    <div className="min-h-[100dvh] flex flex-col bg-[#F5F5F7]">
      {/* Curved-Bottom Obsidian Hero sitting ABOVE the white canvas */}
      <section
        aria-label="Ringkasan saldo utama"
        className="hero-obsidian relative z-10 rounded-b-[34px] px-5 pt-[max(1.25rem,env(safe-area-inset-top))] pb-7 text-white overflow-hidden"
      >
        {/* Top bar */}
        <header className="flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <motion.button
              type="button"
              onClick={onGoProfile}
              aria-label="Buka profil dan pengaturan"
              whileHover={{ scale: 1.06 }}
              whileTap={{ scale: 0.93 }}
              transition={{ type: 'spring', stiffness: 460, damping: 24 }}
              className="h-11 w-11 rounded-full liquid-glass-dark overflow-hidden flex items-center justify-center shrink-0"
            >
              {state.profile.avatarDataUrl ? (
                <img
                  src={state.profile.avatarDataUrl}
                  alt={state.profile.name ? `Foto profil ${state.profile.name}` : 'Foto profil pengguna'}
                  width={44}
                  height={44}
                  fetchPriority="high"
                  className="h-full w-full object-cover"
                />
              ) : (
                <span className="text-[14px] font-bold tracking-wide text-white">
                  {getInitials(state.profile.name)}
                </span>
              )}
            </motion.button>
            <div className="flex items-center gap-2">
              <AlokaaLogo size={24} />
              <span className="text-[15px] font-bold tracking-tight text-white">Alokaa</span>
            </div>
          </div>

          <LiquidButton
            variant="glass-dark"
            size="icon"
            aria-label="Buka notifikasi dan pengingat"
            onClick={() => setNotificationsOpen(true)}
            className="relative"
          >
            <BellIcon size={19} />
            {actionableCount > 0 && (
              <span
                aria-hidden="true"
                className="absolute top-2.5 right-2.5 h-2 w-2 rounded-full bg-white ring-2 ring-[#14161B]"
              />
            )}
          </LiquidButton>
        </header>

        {/* Centered Hero Balance */}
        <div className="mt-6 text-center">
          <p className="text-[14px] font-medium text-neutral-300">{heroLabel}</p>
          <motion.h1
            key={`${focusScope}-${heroAmount}`}
            initial={{ opacity: 0.75, y: 4 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ type: 'spring', stiffness: 400, damping: 30 }}
            className="mt-1 text-[34px] sm:text-[38px] font-bold tracking-tight tabular-nums leading-none"
          >
            <span className="text-[22px] sm:text-[24px] font-semibold text-neutral-300 mr-1.5">
              {heroParts.prefix}
            </span>
            <span className="text-white">{heroParts.main}</span>
            <span className="text-neutral-400 font-medium">{heroParts.muted}</span>
          </motion.h1>

          {/* Clickable status capsule opens Ringkasan Bulan Ini */}
          <div className="mt-3 flex items-center justify-center gap-2">
            <motion.button
              type="button"
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => setSummaryOpen(true)}
              aria-label="Lihat ringkasan arus kas bulan ini"
              className="min-h-[34px] inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-white/10 hover:bg-white/16 border border-white/15 text-[12px] font-medium text-neutral-200 transition-colors"
            >
              {state.transactions.length > 0 ? (
                <span>Masuk bulan ini {formatRupiah(metrics.monthlyIncome, 'compact')}</span>
              ) : (
                <span>Belum ada transaksi tercatat</span>
              )}
            </motion.button>
            {focusScope !== 'total' && (
              <motion.button
                type="button"
                whileTap={{ scale: 0.94 }}
                onClick={() => setFocusScope('total')}
                className="min-h-[34px] px-3 rounded-full bg-white text-[#1C1F26] text-[12px] font-semibold hover:bg-neutral-200"
              >
                Lihat Total
              </motion.button>
            )}
          </div>
        </div>

        {/* Stacked Swipeable Liquid Glass Wallet Cards (fixed height so lower layout never shifts) */}
        <div className="mt-7 relative mx-auto max-w-[360px] h-[158px]">
          {(() => {
            const nextIdx = (activeCardIdx + 1) % CARD_ORDER.length;
            const nextPocket = CARD_ORDER[nextIdx];
            const nextBalance =
              nextPocket === 'reward' ? metrics.totalRewardPool : state.balances[nextPocket];
            const thirdIdx = (activeCardIdx + 2) % CARD_ORDER.length;

            return (
              <>
                {/* Full-height Back Layer 2 (3rd card in deck) */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-x-0 top-0 z-10 h-[126px] rounded-[24px] bg-[#1F222A]/80 border border-white/14 backdrop-blur-md scale-[0.9] origin-top shadow-[0_10px_24px_rgba(0,0,0,0.28)]"
                >
                  <div className="px-5 pt-3.5 flex items-center justify-between opacity-45">
                    <span className="text-[11px] font-semibold text-neutral-300">
                      {POCKET_META[CARD_ORDER[thirdIdx]].label}
                    </span>
                  </div>
                </div>

                {/* Full-height Back Layer 1 (real next card revealed smoothly during swipe) */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-x-0 top-[14px] z-20 h-[126px] rounded-[24px] bg-gradient-to-br from-[#2B2F39]/90 to-[#1C1F26]/92 border border-white/20 backdrop-blur-lg scale-[0.95] origin-top shadow-[0_14px_30px_rgba(0,0,0,0.34)] px-5 py-4 flex flex-col justify-between"
                >
                  <div className="flex items-center justify-between opacity-75">
                    <span className="text-[12px] font-semibold text-neutral-200">
                      {POCKET_META[nextPocket].label}
                    </span>
                    <span className="text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-white/10 text-neutral-200 tabular-nums">
                      {nextIdx + 1} / 3
                    </span>
                  </div>
                  <div className="flex items-end justify-between opacity-70">
                    <p className="text-[20px] font-bold tracking-tight tabular-nums text-white">
                      {formatRupiah(nextBalance, state.settings.numberFormat)}
                    </p>
                    <AlokaaLogo size={24} />
                  </div>
                </div>

                {/* Active Draggable Front Card (z-30, rises smoothly from behind exiting card) */}
                <SwipeableWalletCard
                  key={activeCardPocket}
                  pocket={activeCardPocket}
                  cardIndex={activeCardIdx}
                  balance={activePocketBalance}
                  sharePercent={activePocketShare}
                  totalBalance={metrics.totalBalance}
                  numberFormat={state.settings.numberFormat}
                  onCommitSwipe={handleCommitSwipe}
                  onKeyboardStep={handleKeyboardStep}
                />

                {/* Exiting Swiped Card (strictly z-40 ON TOP, glides off from exact release position) */}
                {exitingCards.map((card) => {
                  const initialRotate = Math.max(-8, Math.min(8, (card.startX / 180) * 8));
                  return (
                    <motion.div
                      key={card.id}
                      aria-hidden="true"
                      initial={{ x: card.startX, rotate: initialRotate, opacity: 1 }}
                      animate={{
                        x: card.dir < 0 ? -380 : 380,
                        rotate: card.dir < 0 ? -12 : 12,
                        opacity: 0,
                      }}
                      transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
                      onAnimationComplete={() => {
                        setExitingCards((prev) => prev.filter((item) => item.id !== card.id));
                      }}
                      className="liquid-card-layer pointer-events-none absolute inset-x-0 top-[28px] z-40 h-[126px] w-full rounded-[24px] px-5 py-4 text-left text-white flex flex-col justify-between"
                    >
                      <div className="flex items-center justify-between">
                        <span className="text-[12px] font-semibold text-neutral-200">
                          {POCKET_META[card.pocket].label}
                        </span>
                        <span className="text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-white/14 text-neutral-100 tabular-nums">
                          {card.cardIndex + 1} / 3
                        </span>
                      </div>
                      <div className="flex items-end justify-between gap-2">
                        <div className="min-w-0">
                          <p className="text-[20px] font-bold tracking-tight tabular-nums text-white truncate">
                            {formatRupiah(card.balance, state.settings.numberFormat)}
                          </p>
                          <p className="text-[12px] text-neutral-300 mt-0.5 truncate">
                            {metrics.totalBalance > 0
                              ? `${formatPercent(card.sharePercent)} dari total saldo · Geser atau ketuk`
                              : 'Geser ke samping atau ketuk ganti pos'}
                          </p>
                        </div>
                        <div className="flex items-center gap-1.5 opacity-95 shrink-0">
                          <AlokaaLogo size={26} />
                        </div>
                      </div>
                    </motion.div>
                  );
                })}
              </>
            );
          })()}
        </div>
      </section>

      {/* Clean White Canvas directly beneath the curved dark hero */}
      <section aria-label="Aksi cepat dan transaksi" className="flex-1 px-5 pt-5 pb-28">
        <div className="flex items-center gap-2.5">
          <LiquidButton
            variant="glass-light"
            size="lg"
            onClick={onOpenIncome}
            className="flex-1 bg-white border-[#E4E5EA] text-[#1C1F26]"
          >
            <IncomeArrowIcon size={17} className="text-[#1C1F26]" />
            <span>Pemasukan</span>
          </LiquidButton>

          <LiquidButton
            variant="glass-light"
            size="icon"
            aria-label="Alokasikan atau pindahkan dana antar pos"
            onClick={() => onOpenTransfer('pegangan', 'pocket:reward')}
            className="h-[52px] w-[52px] bg-white border-[#E4E5EA] text-[#1C1F26] shrink-0"
          >
            <TransferSwapIcon size={19} />
          </LiquidButton>

          <LiquidButton
            variant="glass-light"
            size="lg"
            onClick={onOpenExpense}
            className="flex-1 bg-white border-[#E4E5EA] text-[#1C1F26]"
          >
            <ExpenseArrowIcon size={17} className="text-[#565A64]" />
            <span>Pengeluaran</span>
          </LiquidButton>
        </div>

        {/* 3 Pocket Quick Strip */}
        <div className="mt-4 grid grid-cols-3 gap-2">
          {pocketCards.map(({ id, label, amount, Icon }, idx) => {
            const isSelected = focusScope === id;
            return (
              <motion.button
                key={id}
                type="button"
                whileHover={{ y: -1.5 }}
                whileTap={{ scale: 0.96 }}
                transition={{ type: 'spring', stiffness: 460, damping: 28 }}
                onClick={() => {
                  if (id === 'reward' && isSelected) {
                    onGoReward();
                    return;
                  }
                  setActiveCardIdx(idx);
                  setFocusScope(isSelected ? 'total' : id);
                }}
                className={`min-h-[68px] p-3 rounded-2xl text-left transition-colors border ${
                  isSelected
                    ? 'bg-[#252831] text-white border-[#252831] shadow-[0_8px_18px_rgba(24,26,32,0.16)]'
                    : 'bg-white text-[#1C1F26] border-[#E6E7EC] hover:border-[#C7C9D1]'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span
                    className={`text-[11px] font-semibold truncate ${
                      isSelected ? 'text-neutral-300' : 'text-[#5A5E68]'
                    }`}
                  >
                    {label}
                  </span>
                  <Icon size={15} className={isSelected ? 'text-neutral-300' : 'text-[#565A64]'} />
                </div>
                <p className="mt-1.5 text-[13px] font-bold tabular-nums truncate">
                  {formatRupiah(amount, 'compact')}
                </p>
              </motion.button>
            );
          })}
        </div>

        {/* Recent Transactions Header */}
        <div className="mt-6 flex items-center justify-between gap-3">
          <h2 className="text-[18px] font-bold text-[#181A20] tracking-tight">Transaksi Terbaru</h2>
          <div className="w-[148px]">
            <LiquidDropdown
              compact
              ariaLabel="Filter jenis transaksi"
              options={TX_FILTER_OPTIONS}
              value={filterType}
              onChange={(val) => {
                setFilterType(val);
                setShowAllTx(false);
              }}
            />
          </div>
        </div>

        {/* Transaction List or Honest Empty State */}
        <div className="mt-3">
          {state.transactions.length === 0 ? (
            <div className="rounded-[24px] bg-white border border-[#E6E7EC] p-6 text-center">
              <div className="mx-auto h-12 w-12 rounded-2xl bg-[#F0F1F4] text-[#252831] flex items-center justify-center">
                <WalletIcon size={22} />
              </div>
              <h3 className="mt-3 text-[15px] font-bold text-[#181A20]">Belum ada catatan keuangan</h3>
              <p className="mt-1 text-[13px] text-[#565A64] leading-relaxed">
                Mulai dengan mencatat pemasukan pertama, lalu bagi langsung ke pegangan harian, tabungan cash, atau dana reward.
              </p>
              <div className="mt-4">
                <LiquidButton variant="primary" size="md" onClick={onOpenIncome}>
                  Catat Pemasukan Pertama
                </LiquidButton>
              </div>
            </div>
          ) : filteredTransactions.length === 0 ? (
            <div className="rounded-[24px] bg-white border border-[#E6E7EC] p-5 text-center">
              <p className="text-[14px] font-semibold text-[#181A20]">
                Tidak ada transaksi untuk filter ini
              </p>
              <p className="mt-1 text-[13px] text-[#565A64]">
                Coba ubah filter jenis transaksi untuk melihat catatan lainnya.
              </p>
              <div className="mt-3">
                <LiquidButton variant="glass-light" size="sm" onClick={() => setFilterType('all')}>
                  Tampilkan Semua
                </LiquidButton>
              </div>
            </div>
          ) : (
            <div className="rounded-[24px] bg-white border border-[#E6E7EC] divide-y divide-[#F0F1F4] overflow-hidden">
              <AnimatePresence initial={false}>
                {visibleTransactions.map((tx) => {
                  const isIncome = tx.type === 'pemasukan';
                  const isExpense = tx.type === 'pengeluaran';
                  const signPrefix = isIncome ? '+' : isExpense ? '-' : '';
                  const amountColor = isIncome
                    ? 'text-[#181A20]'
                    : isExpense
                    ? 'text-[#4E525C]'
                    : 'text-[#2E313B]';

                  const subInfo = tx.splitBreakdown
                    ? 'Dibagi ke 3 pos'
                    : tx.type === 'alokasi' && tx.fromPocket && tx.toPocket
                    ? `${POCKET_META[tx.fromPocket].shortLabel} ke ${POCKET_META[tx.toPocket].shortLabel}`
                    : tx.pocket
                    ? POCKET_META[tx.pocket].shortLabel
                    : tx.category;

                  return (
                    <motion.button
                      key={tx.id}
                      type="button"
                      layout
                      initial={{ opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, height: 0 }}
                      whileTap={{ scale: 0.985 }}
                      onClick={() => setSelectedTx(tx)}
                      className="w-full min-h-[68px] px-4 py-3 flex items-center justify-between gap-3 text-left hover:bg-[#F7F7F9] transition-colors"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <span
                          className={`h-11 w-11 rounded-full flex items-center justify-center shrink-0 ${
                            isIncome
                              ? 'bg-[#252831] text-white'
                              : isExpense
                              ? 'bg-[#F0F1F4] text-[#32353E]'
                              : 'bg-[#E6E7EC] text-[#252831]'
                          }`}
                        >
                          <TransactionCategoryIcon category={tx.category} type={tx.type} size={19} />
                        </span>
                        <div className="min-w-0">
                          <p className="text-[14px] font-bold text-[#181A20] truncate">{tx.title}</p>
                          <p className="text-[12px] text-[#5E626C] truncate mt-0.5">
                            {formatRelativeDate(tx.date)} · {subInfo}
                          </p>
                        </div>
                      </div>
                      <span className={`text-[14px] font-bold tabular-nums shrink-0 ${amountColor}`}>
                        {signPrefix}
                        {formatRupiah(tx.amount, state.settings.numberFormat)}
                      </span>
                    </motion.button>
                  );
                })}
              </AnimatePresence>

              {filteredTransactions.length > 5 && (
                <div className="p-2.5 text-center bg-[#FAFAFC]">
                  <LiquidButton
                    variant="ghost"
                    size="sm"
                    fullWidth
                    onClick={() => setShowAllTx((prev) => !prev)}
                  >
                    {showAllTx
                      ? 'Ringkas Daftar'
                      : `Lihat Semua (${filteredTransactions.length} Transaksi)`}
                  </LiquidButton>
                </div>
              )}
            </div>
          )}
        </div>
      </section>

      {/* Premium Transaction Detail Receipt Modal */}
      <LiquidModal
        open={Boolean(selectedTx)}
        onClose={() => setSelectedTx(null)}
        title="Detail Transaksi"
        subtitle={selectedTx ? formatFullDateTime(selectedTx.date) : undefined}
      >
        {selectedTx && (() => {
          const txParts = formatHeroBalanceParts(selectedTx.amount, 'full');
          const sign =
            selectedTx.type === 'pemasukan'
              ? '+'
              : selectedTx.type === 'pengeluaran'
              ? '-'
              : '';
          const typeLabel =
            selectedTx.type === 'pemasukan'
              ? 'Pemasukan'
              : selectedTx.type === 'pengeluaran'
              ? 'Pengeluaran'
              : 'Alokasi Dana';
          const refCode = selectedTx.id.replace('tx_', '').slice(0, 8).toUpperCase();

          return (
            <div className="space-y-4">
              {/* Elevated Soft-Graphite Monochrome Receipt Hero */}
              <div className="relative overflow-hidden rounded-[24px] bg-gradient-to-br from-[#23262F] via-[#2D313C] to-[#1D2027] p-5 text-white border border-white/14 shadow-[0_14px_30px_rgba(24,26,32,0.2)]">
                <div className="flex items-center justify-between gap-2">
                  <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-white/12 border border-white/15">
                    <TransactionCategoryIcon
                      category={selectedTx.category}
                      type={selectedTx.type}
                      size={15}
                    />
                    <span className="text-[12px] font-semibold text-neutral-100">{typeLabel}</span>
                  </div>
                  <AlokaaLogo size={24} />
                </div>

                <div className="mt-5">
                  <p className="text-[13px] font-medium text-neutral-300 truncate">
                    {selectedTx.title}
                  </p>
                  <p className="mt-1 text-[30px] font-bold tracking-tight tabular-nums leading-none">
                    <span className="text-[19px] font-semibold text-neutral-300 mr-1">
                      {sign}
                      {txParts.prefix}
                    </span>
                    <span className="text-white">{txParts.main}</span>
                    <span className="text-neutral-400 font-medium">{txParts.muted}</span>
                  </p>
                </div>

                <div className="mt-4 pt-3 border-t border-white/12 flex items-center justify-between text-[11px] text-neutral-300">
                  <span className="inline-flex items-center gap-1.5 font-medium">
                    <CheckIcon size={13} />
                    <span>Tercatat di Alokaa</span>
                  </span>
                  <span className="tabular-nums font-semibold tracking-wide text-neutral-400">
                    #{refCode}
                  </span>
                </div>
              </div>

              {/* Clean Receipt Metadata Group */}
              <div className="rounded-[22px] bg-[#F7F7F9] border border-[#E6E7EC] divide-y divide-[#ECEEF2] overflow-hidden">
                <div className="px-4 py-3 flex items-center justify-between gap-3 text-[13px]">
                  <span className="text-[#5E626C] font-medium">Kategori</span>
                  <span className="font-semibold text-[#1C1F26] text-right">{selectedTx.category}</span>
                </div>

                {selectedTx.pocket && (
                  <div className="px-4 py-3 flex items-center justify-between gap-3 text-[13px]">
                    <span className="text-[#5E626C] font-medium">Pos Dana</span>
                    <span className="font-semibold text-[#1C1F26] text-right">
                      {POCKET_META[selectedTx.pocket].label}
                    </span>
                  </div>
                )}

                {selectedTx.fromPocket && selectedTx.toPocket && (
                  <div className="px-4 py-3 flex items-center justify-between gap-3 text-[13px]">
                    <span className="text-[#5E626C] font-medium">Alur Perpindahan</span>
                    <span className="font-semibold text-[#1C1F26] text-right">
                      {POCKET_META[selectedTx.fromPocket].shortLabel} ke{' '}
                      {POCKET_META[selectedTx.toPocket].shortLabel}
                    </span>
                  </div>
                )}

                <div className="px-4 py-3 flex items-center justify-between gap-3 text-[13px]">
                  <span className="text-[#5E626C] font-medium">Waktu</span>
                  <span className="font-semibold text-[#1C1F26] text-right tabular-nums">
                    {formatRelativeDate(selectedTx.date)}
                  </span>
                </div>
              </div>

              {/* Auto-Split Breakdown with Proportion Bar */}
              {selectedTx.splitBreakdown && (
                <div className="rounded-[22px] bg-[#F7F7F9] border border-[#E6E7EC] p-4 space-y-3">
                  <div className="flex items-center justify-between">
                    <p className="text-[12px] font-bold text-[#353942]">Rincian Pembagian 3 Pos</p>
                    <span className="text-[11px] font-semibold text-[#5E626C]">Otomatis</span>
                  </div>

                  <div className="h-2 rounded-full bg-[#E5E6EB] overflow-hidden flex gap-0.5">
                    {(['pegangan', 'tabungan', 'reward'] as PocketId[]).map((k, idx) => {
                      const val = selectedTx.splitBreakdown![k];
                      const pct = selectedTx.amount > 0 ? (val / selectedTx.amount) * 100 : 0;
                      const shades = ['bg-[#252831]', 'bg-[#636874]', 'bg-[#A6AAB4]'];
                      return (
                        <div
                          key={k}
                          className={`h-full ${shades[idx]}`}
                          style={{ width: `${pct}%` }}
                        />
                      );
                    })}
                  </div>

                  <div className="space-y-1.5">
                    {(['pegangan', 'tabungan', 'reward'] as PocketId[]).map((k) => {
                      const val = selectedTx.splitBreakdown![k];
                      const pct = selectedTx.amount > 0 ? (val / selectedTx.amount) * 100 : 0;
                      return (
                        <div key={k} className="flex items-center justify-between text-[13px] tabular-nums">
                          <span className="text-[#5A5E68]">{POCKET_META[k].label}</span>
                          <span className="font-semibold text-[#1C1F26]">
                            {formatRupiah(val)}{' '}
                            <span className="text-[11px] font-medium text-[#6B707C]">
                              ({formatPercent(pct)})
                            </span>
                          </span>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              <LiquidButton
                variant="danger"
                size="md"
                fullWidth
                onClick={() => {
                  onDeleteTransaction(selectedTx.id);
                  setSelectedTx(null);
                }}
              >
                <TrashIcon size={16} />
                <span>Hapus Transaksi & Kembalikan Saldo</span>
              </LiquidButton>
            </div>
          );
        })()}
      </LiquidModal>

      {/* Real Notifications Modal (Bell Icon) */}
      <LiquidModal
        open={notificationsOpen}
        onClose={() => setNotificationsOpen(false)}
        title="Notifikasi"
        subtitle="Pengingat alokasi dana dan progres target rewardmu"
      >
        {notifications.length === 0 ? (
          <div className="py-6 px-2 text-center space-y-2.5">
            <div className="mx-auto h-12 w-12 rounded-2xl bg-[#F0F1F4] text-[#4A4E59] flex items-center justify-center">
              <BellIcon size={21} />
            </div>
            <p className="text-[15px] font-bold text-[#1C1F26]">Belum ada notifikasi</p>
            <p className="text-[13px] text-[#5E626C] leading-relaxed">
              Pengingat dana reward yang belum dialokasikan dan target yang hampir tercapai akan muncul otomatis di sini.
            </p>
          </div>
        ) : (
          <div className="space-y-2.5">
            {notifications.map((item) => (
              <div
                key={item.id}
                className="rounded-[20px] bg-[#F7F7F9] border border-[#E6E7EC] p-3.5 space-y-2"
              >
                <div className="flex items-start justify-between gap-2">
                  <p className="text-[14px] font-bold text-[#1C1F26] leading-snug">{item.title}</p>
                  <span className="text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-white border border-[#E2E3E8] text-[#454954] shrink-0">
                    {item.tag}
                  </span>
                </div>
                <p className="text-[13px] text-[#585C66] leading-relaxed">{item.body}</p>
                {item.actionLabel && item.onAction && (
                  <div className="pt-0.5">
                    <LiquidButton
                      variant="glass-light"
                      size="sm"
                      onClick={item.onAction}
                      className="min-h-[38px] text-[12px] bg-white"
                    >
                      {item.actionLabel}
                    </LiquidButton>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </LiquidModal>

      {/* Monthly Cashflow Summary Modal (Status Capsule) */}
      <LiquidModal
        open={summaryOpen}
        onClose={() => setSummaryOpen(false)}
        title="Ringkasan Bulan Ini"
        subtitle="Berdasarkan transaksi asli yang tercatat di perangkat ini"
      >
        <div className="space-y-3">
          <div className="grid grid-cols-2 gap-3">
            <div className="p-4 rounded-2xl bg-[#252831] text-white">
              <p className="text-[12px] font-semibold text-neutral-300">Total Pemasukan</p>
              <p className="mt-1 text-[17px] font-bold tabular-nums">
                {formatRupiah(metrics.monthlyIncome, state.settings.numberFormat)}
              </p>
            </div>
            <div className="p-4 rounded-2xl bg-[#F3F4F6] border border-[#E4E5EA]">
              <p className="text-[12px] font-semibold text-[#565A64]">Total Pengeluaran</p>
              <p className="mt-1 text-[17px] font-bold text-[#1C1F26] tabular-nums">
                {formatRupiah(metrics.monthlyExpense, state.settings.numberFormat)}
              </p>
            </div>
          </div>

          <div className="p-4 rounded-2xl bg-[#F5F5F7] border border-[#E5E6EB] space-y-2.5">
            <p className="text-[13px] font-bold text-[#1C1F26]">Sebaran Pos Dana Saat Ini</p>
            {(['pegangan', 'tabungan', 'reward'] as PocketId[]).map((id) => {
              const amount = id === 'reward' ? metrics.totalRewardPool : state.balances[id];
              const pct = metrics.totalBalance > 0 ? (amount / metrics.totalBalance) * 100 : 0;
              return (
                <div key={id} className="space-y-1">
                  <div className="flex justify-between text-[13px] tabular-nums">
                    <span className="font-medium text-[#454954]">{POCKET_META[id].label}</span>
                    <span className="font-bold text-[#1C1F26]">
                      {formatRupiah(amount)} ({formatPercent(pct)})
                    </span>
                  </div>
                  <div className="h-2 rounded-full bg-[#E2E3E8] overflow-hidden">
                    <div
                      className="h-full rounded-full bg-[#2C303A]"
                      style={{ width: `${Math.min(100, pct)}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </LiquidModal>
    </div>
  );
};
