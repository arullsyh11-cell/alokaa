import React, { useMemo, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import {
  AlertCircleIcon,
  CameraPhotoIcon,
  CheckIcon,
  GiftRewardIcon,
  PlusIcon,
  RewardCategoryIcon,
  TransferSwapIcon,
  TrashIcon,
} from '../components/Icons';
import { LiquidButton } from '../components/LiquidButton';
import { DropdownOption, LiquidDropdown } from '../components/LiquidDropdown';
import { LiquidModal } from '../components/LiquidModal';
import { FinanceState, PocketId, RewardTarget } from '../types/finance';
import { formatHeroBalanceParts, formatPercent, formatRupiah } from '../utils/format';
import { resizeImageFileToDataUrl } from '../utils/image';

interface RewardScreenProps {
  state: FinanceState;
  metrics: {
    activeRewards: RewardTarget[];
    allocatedInRewards: number;
    totalRewardPool: number;
    rewardTargetTotal: number;
    overallRewardPercent: number;
  };
  onOpenAddReward: () => void;
  onOpenTransfer: (from?: PocketId, dest?: string) => void;
  onUpdateRewardPhoto: (id: string, photoDataUrl: string | null) => void;
  onClaimReward: (id: string) => { ok: boolean; error?: string };
  onDeleteReward: (id: string) => void;
}

type RewardFilter = 'active' | 'all' | 'claimed';

const REWARD_FILTER_OPTIONS: DropdownOption<RewardFilter>[] = [
  { value: 'active', label: 'Target Aktif' },
  { value: 'all', label: 'Semua Target' },
  { value: 'claimed', label: 'Sudah Diklaim' },
];

export const RewardScreen: React.FC<RewardScreenProps> = ({
  state,
  metrics,
  onOpenAddReward,
  onOpenTransfer,
  onUpdateRewardPhoto,
  onClaimReward,
  onDeleteReward,
}) => {
  const [filter, setFilter] = useState<RewardFilter>('active');
  const [focusedId, setFocusedId] = useState<string | null>(null);
  const [selectedRewardId, setSelectedRewardId] = useState<string | null>(null);
  const [photoBusy, setPhotoBusy] = useState(false);
  const [actionError, setActionError] = useState<string | null>(null);

  const heroPhotoInputRef = useRef<HTMLInputElement>(null);
  const detailPhotoInputRef = useRef<HTMLInputElement>(null);

  const filteredRewards = useMemo(() => {
    if (filter === 'active') return state.rewards.filter((r) => !r.claimedAt);
    if (filter === 'claimed') return state.rewards.filter((r) => Boolean(r.claimedAt));
    return state.rewards;
  }, [state.rewards, filter]);

  const featuredReward = useMemo(() => {
    if (filteredRewards.length === 0) return null;
    return filteredRewards.find((r) => r.id === focusedId) ?? filteredRewards[0];
  }, [filteredRewards, focusedId]);

  const selectedReward = useMemo(() => {
    if (!selectedRewardId) return null;
    return state.rewards.find((r) => r.id === selectedRewardId) ?? null;
  }, [state.rewards, selectedRewardId]);

  const totalPoolParts = formatHeroBalanceParts(metrics.totalRewardPool, state.settings.numberFormat);
  const totalRemainingActive = Math.max(0, metrics.rewardTargetTotal - metrics.allocatedInRewards);

  const handleUploadPhotoForReward = async (
    rewardId: string,
    event: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;
    setPhotoBusy(true);
    setActionError(null);
    try {
      const dataUrl = await resizeImageFileToDataUrl(file, 560, 340);
      onUpdateRewardPhoto(rewardId, dataUrl);
    } catch (err) {
      setActionError(err instanceof Error ? err.message : 'Gagal memproses foto reward.');
    } finally {
      setPhotoBusy(false);
    }
  };

  return (
    <div className="min-h-[100dvh] flex flex-col bg-[#F5F5F7]">
      {/* Curved-Bottom Obsidian Hero with Motivation Photo & Progress Bar */}
      <section
        aria-label="Progres target reward dan foto motivasi"
        className="hero-obsidian relative z-10 rounded-b-[34px] px-5 pt-[max(1.25rem,env(safe-area-inset-top))] pb-6 text-white"
      >
        {/* Top bar */}
        <header className="flex items-center justify-between gap-3">
          <div>
            <h1 className="text-[20px] font-bold tracking-tight text-white">Target Reward</h1>
            <p className="text-[12px] text-neutral-400 mt-0.5">
              Pantau sisa tabungan & foto motivasimu
            </p>
          </div>
          <LiquidButton
            variant="glass-dark"
            size="icon"
            aria-label="Tambah target reward baru"
            onClick={onOpenAddReward}
          >
            <PlusIcon size={20} />
          </LiquidButton>
        </header>

        {/* Filter Row */}
        <div className="mt-4 flex items-center justify-between gap-3">
          <div className="text-[12px] text-neutral-300 tabular-nums">
            {metrics.activeRewards.length > 0 ? (
              <span>
                Sisa total aktif:{' '}
                <strong className="text-white">{formatRupiah(totalRemainingActive)}</strong>
              </span>
            ) : (
              <span>Belum ada target aktif</span>
            )}
          </div>
          <div className="w-[146px] shrink-0">
            <LiquidDropdown
              compact
              theme="dark"
              ariaLabel="Filter status target reward"
              options={REWARD_FILTER_OPTIONS}
              value={filter}
              onChange={setFilter}
            />
          </div>
        </div>

        {/* Hero Progress Showcase or Honest Empty State */}
        <div className="mt-4">
          {!featuredReward ? (
            <div className="liquid-glass-dark rounded-[26px] p-5 text-center">
              <div className="mx-auto h-14 w-14 rounded-2xl bg-white/10 border border-white/15 flex items-center justify-center text-white">
                <GiftRewardIcon size={26} />
              </div>
              <p className="mt-3 text-[16px] font-bold text-white">
                {filter === 'claimed' ? 'Belum ada reward diklaim' : 'Belum ada target reward'}
              </p>
              <p className="mt-1 text-[13px] text-neutral-300 leading-relaxed">
                {filter === 'claimed'
                  ? 'Target reward yang sudah kamu capai dan klaim akan muncul di sini.'
                  : 'Tambahkan target beserta foto impianmu untuk melihat progress bar dan sisa dana yang perlu ditabung.'}
              </p>

              {/* Empty progress bar track */}
              <div className="mt-4 space-y-1.5 text-left">
                <div className="flex justify-between text-[12px] text-neutral-300 tabular-nums">
                  <span>Progres menabung</span>
                  <span className="font-bold text-white">0%</span>
                </div>
                <div
                  role="progressbar"
                  aria-label="Progres target reward kosong"
                  aria-valuenow={0}
                  aria-valuemin={0}
                  aria-valuemax={100}
                  className="h-3 rounded-full bg-white/12 overflow-hidden"
                >
                  <div className="h-full w-0 rounded-full bg-white" />
                </div>
              </div>

              {filter !== 'claimed' && (
                <div className="mt-5">
                  <LiquidButton
                    variant="glass-light"
                    size="md"
                    onClick={onOpenAddReward}
                    className="bg-white text-[#0B0C0F] border-white hover:bg-neutral-200"
                  >
                    <PlusIcon size={17} />
                    <span>Buat Target Reward</span>
                  </LiquidButton>
                </div>
              )}
            </div>
          ) : (
            (() => {
              const progress =
                featuredReward.targetAmount > 0
                  ? Math.min(100, (featuredReward.allocatedAmount / featuredReward.targetAmount) * 100)
                  : 0;
              const remaining = Math.max(
                0,
                featuredReward.targetAmount - featuredReward.allocatedAmount
              );
              const isClaimed = Boolean(featuredReward.claimedAt);

              return (
                <div className="space-y-3">
                  {/* Target selector pills if multiple rewards exist */}
                  {filteredRewards.length > 1 && (
                    <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
                      {filteredRewards.map((rw) => {
                        const isFocused = rw.id === featuredReward.id;
                        return (
                          <motion.button
                            key={rw.id}
                            type="button"
                            whileTap={{ scale: 0.94 }}
                            onClick={() => setFocusedId(rw.id)}
                            className={`min-h-[36px] px-3 rounded-full text-[12px] font-semibold shrink-0 border transition-colors ${
                              isFocused
                                ? 'bg-white text-[#0B0C0F] border-white'
                                : 'bg-white/10 text-neutral-200 border-white/15 hover:bg-white/18'
                            }`}
                          >
                            {rw.name}
                          </motion.button>
                        );
                      })}
                    </div>
                  )}

                  {/* Featured Motivation Photo + Progress Bar Card */}
                  <div className="liquid-card-layer rounded-[26px] overflow-hidden">
                    <input
                      ref={heroPhotoInputRef}
                      type="file"
                      accept="image/*"
                      onChange={(e) => handleUploadPhotoForReward(featuredReward.id, e)}
                      className="sr-only"
                      aria-label={`Unggah foto motivasi untuk ${featuredReward.name}`}
                    />

                    {/* Motivation Photo Area */}
                    {featuredReward.photoDataUrl ? (
                      <div className="relative h-44 w-full bg-[#121418]">
                        <img
                          src={featuredReward.photoDataUrl}
                          alt={`Foto motivasi target ${featuredReward.name}`}
                          width={560}
                          height={340}
                          fetchPriority="high"
                          className="h-full w-full object-cover"
                        />
                        <div
                          aria-hidden="true"
                          className="absolute inset-0 bg-gradient-to-t from-[#090A0D]/85 via-[#090A0D]/20 to-transparent"
                        />
                        <motion.button
                          type="button"
                          disabled={photoBusy}
                          whileTap={{ scale: 0.94 }}
                          onClick={() => heroPhotoInputRef.current?.click()}
                          aria-label={`Ganti foto target ${featuredReward.name}`}
                          className="absolute top-3 right-3 min-h-[36px] px-3 rounded-full bg-black/55 backdrop-blur-md border border-white/25 text-white text-[12px] font-semibold inline-flex items-center gap-1.5 hover:bg-black/75"
                        >
                          <CameraPhotoIcon size={14} />
                          <span>{photoBusy ? 'Memproses...' : 'Ganti Foto'}</span>
                        </motion.button>
                        <div className="absolute bottom-3 left-4 right-4 flex items-end justify-between gap-2">
                          <div className="min-w-0">
                            <p className="text-[11px] font-semibold uppercase tracking-wider text-neutral-300">
                              {isClaimed ? 'Target Diklaim' : 'Target Pilihan'}
                            </p>
                            <h2 className="text-[19px] font-bold text-white truncate leading-tight">
                              {featuredReward.name}
                            </h2>
                          </div>
                          <span className="px-3 py-1 rounded-full bg-white text-[#0B0C0F] text-[13px] font-bold tabular-nums shrink-0">
                            {formatPercent(progress)}
                          </span>
                        </div>
                      </div>
                    ) : (
                      <div className="px-4 pt-4 pb-2 flex items-start justify-between gap-3">
                        <div className="flex items-center gap-3 min-w-0">
                          <span className="h-12 w-12 rounded-2xl bg-white/12 border border-white/20 text-white flex items-center justify-center shrink-0">
                            <RewardCategoryIcon icon={featuredReward.icon} size={22} />
                          </span>
                          <div className="min-w-0">
                            <h2 className="text-[18px] font-bold text-white truncate">
                              {featuredReward.name}
                            </h2>
                            <motion.button
                              type="button"
                              disabled={photoBusy}
                              whileTap={{ scale: 0.95 }}
                              onClick={() => heroPhotoInputRef.current?.click()}
                              className="mt-1 inline-flex items-center gap-1.5 text-[12px] font-semibold text-neutral-200 hover:text-white underline underline-offset-4"
                            >
                              <CameraPhotoIcon size={14} />
                              <span>{photoBusy ? 'Memproses foto...' : 'Tambah Foto Motivasi'}</span>
                            </motion.button>
                          </div>
                        </div>
                        <span className="px-3 py-1 rounded-full bg-white text-[#0B0C0F] text-[13px] font-bold tabular-nums shrink-0">
                          {formatPercent(progress)}
                        </span>
                      </div>
                    )}

                    {/* Progress Bar & Remaining Savings Readout */}
                    <div className="p-4 space-y-3">
                      <div
                        role="progressbar"
                        aria-label={`Progres tabungan ${featuredReward.name}`}
                        aria-valuenow={Math.round(progress)}
                        aria-valuemin={0}
                        aria-valuemax={100}
                        className="h-3.5 rounded-full bg-white/14 p-0.5 overflow-hidden border border-white/12"
                      >
                        <motion.div
                          initial={{ width: 0 }}
                          animate={{ width: `${Math.min(100, progress)}%` }}
                          transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
                          className="h-full rounded-full bg-gradient-to-r from-[#D4D7DF] to-[#FFFFFF]"
                        />
                      </div>

                      <div className="grid grid-cols-2 gap-2.5 pt-0.5">
                        <div className="rounded-2xl bg-white/8 border border-white/12 px-3 py-2.5">
                          <p className="text-[11px] font-medium text-neutral-300">Terkumpul</p>
                          <p className="mt-0.5 text-[15px] font-bold text-white tabular-nums truncate">
                            {formatRupiah(featuredReward.allocatedAmount, state.settings.numberFormat)}
                          </p>
                          <p className="text-[11px] text-neutral-400 tabular-nums truncate">
                            dari {formatRupiah(featuredReward.targetAmount, state.settings.numberFormat)}
                          </p>
                        </div>

                        <div className="rounded-2xl bg-white text-[#0B0C0F] px-3 py-2.5">
                          <p className="text-[11px] font-semibold text-[#525660]">
                            {isClaimed
                              ? 'Status Target'
                              : remaining === 0
                              ? 'Status Target'
                              : 'Sisa Harus Ditabung'}
                          </p>
                          <p className="mt-0.5 text-[15px] font-bold text-[#0B0C0F] tabular-nums truncate">
                            {isClaimed
                              ? 'Sudah Diklaim'
                              : remaining === 0
                              ? 'Tercapai 100%'
                              : formatRupiah(remaining, state.settings.numberFormat)}
                          </p>
                          <p className="text-[11px] text-[#5A5E68] truncate">
                            {isClaimed
                              ? 'Reward sudah dicairkan'
                              : remaining === 0
                              ? 'Siap untuk diklaim'
                              : 'Kurang untuk capai target'}
                          </p>
                        </div>
                      </div>

                      {!isClaimed && (
                        <div className="flex items-center gap-2 pt-1">
                          <LiquidButton
                            variant="glass-dark"
                            size="sm"
                            fullWidth
                            onClick={() => {
                              const from: PocketId =
                                state.balances.reward > 0
                                  ? 'reward'
                                  : state.balances.pegangan > 0
                                  ? 'pegangan'
                                  : 'tabungan';
                              onOpenTransfer(from, `reward:${featuredReward.id}`);
                            }}
                          >
                            <TransferSwapIcon size={15} />
                            <span>Tambah Dana</span>
                          </LiquidButton>
                          <LiquidButton
                            variant="glass-dark"
                            size="sm"
                            onClick={() => {
                              setActionError(null);
                              setSelectedRewardId(featuredReward.id);
                            }}
                            className="shrink-0"
                          >
                            Detail
                          </LiquidButton>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              );
            })()
          )}
        </div>
      </section>

      {/* Clean White Canvas Below the Curved Obsidian Hero */}
      <section aria-label="Rincian dana dan daftar target reward" className="flex-1 px-5 pt-5 pb-28">
        <div className="flex items-center justify-between gap-2">
          <h2 className="text-[18px] font-bold text-[#0B0C0F] tracking-tight">Dana Reward</h2>
          <LiquidButton
            variant="ghost"
            size="sm"
            onClick={() => onOpenTransfer('pegangan', 'pocket:reward')}
            className="text-[#0B0C0F]"
          >
            <TransferSwapIcon size={16} />
            <span>Alokasi Dana</span>
          </LiquidButton>
        </div>

        {/* Centered Large Total */}
        <div className="mt-2 text-center">
          <p className="text-[30px] font-bold tracking-tight tabular-nums text-[#0B0C0F] leading-tight">
            <span className="text-[20px] font-semibold text-[#525660] mr-1">{totalPoolParts.prefix}</span>
            <span>{totalPoolParts.main}</span>
            <span className="text-[#969AA4] font-medium">{totalPoolParts.muted}</span>
          </p>
          <p className="mt-1 text-[12px] font-medium text-[#5A5E68] tabular-nums">
            Siap dialokasikan: {formatRupiah(state.balances.reward)} · Di target:{' '}
            {formatRupiah(metrics.allocatedInRewards)}
          </p>
        </div>

        {/* Target List with Photo Thumbnails, Progress Bars & Remaining Amount */}
        <div className="mt-5">
          {filteredRewards.length === 0 ? (
            <div className="rounded-[24px] bg-white border border-[#E6E7EC] p-5 text-center">
              <p className="text-[14px] font-semibold text-[#0B0C0F]">Daftar target masih kosong</p>
              <p className="mt-1 text-[13px] text-[#5A5E68]">
                Tambahkan target barang, liburan, atau hadiah diri sendiri beserta fotonya agar dana reward lebih terarah.
              </p>
              <div className="mt-4 flex justify-center">
                <LiquidButton variant="primary" size="md" onClick={onOpenAddReward}>
                  <PlusIcon size={17} />
                  <span>Tambah Target</span>
                </LiquidButton>
              </div>
            </div>
          ) : (
            <div className="space-y-3">
              {filteredRewards.map((rw) => {
                const progress =
                  rw.targetAmount > 0 ? Math.min(100, (rw.allocatedAmount / rw.targetAmount) * 100) : 0;
                const remaining = Math.max(0, rw.targetAmount - rw.allocatedAmount);
                const isClaimed = Boolean(rw.claimedAt);
                const isFocused = featuredReward?.id === rw.id;

                return (
                  <motion.button
                    key={rw.id}
                    type="button"
                    whileHover={{ y: -2 }}
                    whileTap={{ scale: 0.98 }}
                    transition={{ type: 'spring', stiffness: 420, damping: 28 }}
                    onClick={() => {
                      setFocusedId(rw.id);
                      setActionError(null);
                      setSelectedRewardId(rw.id);
                    }}
                    className={`w-full rounded-[22px] bg-white border p-3.5 text-left transition-colors shadow-[0_4px_14px_rgba(11,12,15,0.03)] ${
                      isFocused ? 'border-[#0B0C0F]' : 'border-[#E6E7EC] hover:border-[#C2C4CC]'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      {rw.photoDataUrl ? (
                        <img
                          src={rw.photoDataUrl}
                          alt={`Thumbnail target ${rw.name}`}
                          width={56}
                          height={56}
                          className="h-14 w-14 rounded-2xl object-cover border border-[#E6E7EC] shrink-0"
                        />
                      ) : (
                        <span className="h-14 w-14 rounded-2xl bg-[#F2F3F6] border border-[#E6E7EC] text-[#0B0C0F] flex items-center justify-center shrink-0">
                          <RewardCategoryIcon icon={rw.icon} size={22} />
                        </span>
                      )}

                      <div className="min-w-0 flex-1">
                        <div className="flex items-center justify-between gap-2">
                          <p className="text-[15px] font-bold text-[#0B0C0F] truncate">{rw.name}</p>
                          <span className="text-[12px] font-bold tabular-nums px-2 py-0.5 rounded-full bg-[#F0F1F4] text-[#0B0C0F] shrink-0">
                            {isClaimed ? 'Diklaim' : formatPercent(progress)}
                          </span>
                        </div>

                        <div className="mt-2 h-2 rounded-full bg-[#EAEBEF] overflow-hidden">
                          <div
                            className="h-full rounded-full bg-[#2C303A] transition-all duration-300"
                            style={{ width: `${Math.min(100, progress)}%` }}
                          />
                        </div>

                        <div className="mt-2 flex items-center justify-between gap-2 text-[12px] tabular-nums">
                          <span className="text-[#5A5E68] truncate">
                            Terkumpul {formatRupiah(rw.allocatedAmount, 'compact')} /{' '}
                            {formatRupiah(rw.targetAmount, 'compact')}
                          </span>
                          <span className="font-bold text-[#0B0C0F] shrink-0">
                            {isClaimed
                              ? 'Selesai'
                              : remaining === 0
                              ? 'Tercapai!'
                              : `Sisa ${formatRupiah(remaining, state.settings.numberFormat)}`}
                          </span>
                        </div>
                      </div>
                    </div>
                  </motion.button>
                );
              })}
            </div>
          )}
        </div>
      </section>

      {/* Reward Detail & Action Modal */}
      <LiquidModal
        open={Boolean(selectedReward)}
        onClose={() => {
          setSelectedRewardId(null);
          setActionError(null);
        }}
        title={selectedReward?.name ?? 'Detail Target Reward'}
        subtitle={
          selectedReward?.claimedAt
            ? 'Reward ini sudah diklaim'
            : 'Kelola foto motivasi, tambah dana, atau klaim reward'
        }
      >
        {selectedReward && (() => {
          const pct =
            selectedReward.targetAmount > 0
              ? Math.min(100, (selectedReward.allocatedAmount / selectedReward.targetAmount) * 100)
              : 0;
          const remaining = Math.max(
            0,
            selectedReward.targetAmount - selectedReward.allocatedAmount
          );

          return (
            <div className="space-y-4">
              <input
                ref={detailPhotoInputRef}
                type="file"
                accept="image/*"
                onChange={(e) => handleUploadPhotoForReward(selectedReward.id, e)}
                className="sr-only"
                aria-label={`Ubah foto motivasi untuk ${selectedReward.name}`}
              />

              {/* Photo banner in detail modal */}
              {selectedReward.photoDataUrl ? (
                <div className="relative rounded-2xl overflow-hidden border border-[#E4E5EA]">
                  <img
                    src={selectedReward.photoDataUrl}
                    alt={`Foto target ${selectedReward.name}`}
                    width={560}
                    height={340}
                    className="w-full h-40 object-cover"
                  />
                  <div className="absolute bottom-2.5 right-2.5 flex items-center gap-1.5">
                    <LiquidButton
                      variant="solid-dark"
                      size="sm"
                      disabled={photoBusy}
                      onClick={() => detailPhotoInputRef.current?.click()}
                      className="min-h-[36px] px-3 text-[12px]"
                    >
                      <CameraPhotoIcon size={14} />
                      <span>{photoBusy ? 'Memproses...' : 'Ganti Foto'}</span>
                    </LiquidButton>
                    <LiquidButton
                      variant="glass-light"
                      size="sm"
                      aria-label="Hapus foto motivasi"
                      onClick={() => onUpdateRewardPhoto(selectedReward.id, null)}
                      className="min-h-[36px] px-2.5 text-[12px]"
                    >
                      <TrashIcon size={14} />
                    </LiquidButton>
                  </div>
                </div>
              ) : (
                <LiquidButton
                  variant="glass-light"
                  size="md"
                  fullWidth
                  disabled={photoBusy}
                  onClick={() => detailPhotoInputRef.current?.click()}
                >
                  <CameraPhotoIcon size={17} />
                  <span>{photoBusy ? 'Memproses foto...' : 'Unggah Foto Motivasi Reward'}</span>
                </LiquidButton>
              )}

              {/* Progress summary box */}
              <div className="p-4 rounded-2xl bg-[#F5F5F7] border border-[#E5E6EB] space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <div>
                    <p className="text-[12px] font-semibold text-[#5A5E68]">Sisa Harus Ditabung</p>
                    <p className="text-[22px] font-bold text-[#0B0C0F] tabular-nums">
                      {selectedReward.claimedAt
                        ? 'Sudah Diklaim'
                        : remaining === 0
                        ? 'Rp 0 (Tercapai!)'
                        : formatRupiah(remaining)}
                    </p>
                  </div>
                  <div className="h-14 w-14 rounded-full bg-[#282B34] text-white flex items-center justify-center font-bold text-[14px] tabular-nums shrink-0">
                    {formatPercent(pct)}
                  </div>
                </div>

                <div className="h-2.5 rounded-full bg-[#E1E2E8] overflow-hidden">
                  <div
                    className="h-full rounded-full bg-[#2C303A]"
                    style={{ width: `${Math.min(100, pct)}%` }}
                  />
                </div>

                <div className="flex justify-between text-[12px] text-[#525660] tabular-nums">
                  <span>Terkumpul {formatRupiah(selectedReward.allocatedAmount)}</span>
                  <span>Target {formatRupiah(selectedReward.targetAmount)}</span>
                </div>
              </div>

              {actionError && (
                <div
                  role="alert"
                  className="flex items-start gap-2 p-3 rounded-xl bg-[#F9ECEF] border border-[#F0C4CD] text-[#9E1C2E] text-[13px] font-medium"
                >
                  <AlertCircleIcon size={17} className="shrink-0 mt-0.5" />
                  <span>{actionError}</span>
                </div>
              )}

              {!selectedReward.claimedAt && (
                <div className="space-y-2.5">
                  <LiquidButton
                    variant="primary"
                    size="lg"
                    fullWidth
                    onClick={() => {
                      const from: PocketId =
                        state.balances.reward > 0
                          ? 'reward'
                          : state.balances.pegangan > 0
                          ? 'pegangan'
                          : 'tabungan';
                      setSelectedRewardId(null);
                      onOpenTransfer(from, `reward:${selectedReward.id}`);
                    }}
                  >
                    <TransferSwapIcon size={17} />
                    <span>Tambah Dana ke Target Ini</span>
                  </LiquidButton>

                  <LiquidButton
                    variant="glass-light"
                    size="md"
                    fullWidth
                    onClick={() => {
                      const res = onClaimReward(selectedReward.id);
                      if (!res.ok) {
                        setActionError(res.error ?? 'Belum dapat mengklaim reward.');
                        return;
                      }
                      setSelectedRewardId(null);
                    }}
                  >
                    <CheckIcon size={17} />
                    <span>Klaim & Cairkan Reward</span>
                  </LiquidButton>
                </div>
              )}

              <LiquidButton
                variant="danger"
                size="md"
                fullWidth
                onClick={() => {
                  onDeleteReward(selectedReward.id);
                  setSelectedRewardId(null);
                }}
              >
                <TrashIcon size={17} />
                <span>
                  {selectedReward.claimedAt
                    ? 'Hapus Riwayat Target'
                    : 'Hapus Target & Kembalikan ke Dana Reward'}
                </span>
              </LiquidButton>
            </div>
          );
        })()}
      </LiquidModal>
    </div>
  );
};
