import React, { useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { LiquidModal } from './LiquidModal';
import { LiquidButton } from './LiquidButton';
import { DropdownOption, LiquidDropdown } from './LiquidDropdown';
import {
  AlertCircleIcon,
  CameraPhotoIcon,
  CashVaultIcon,
  GiftRewardIcon,
  RewardCategoryIcon,
  TrashIcon,
  WalletIcon,
} from './Icons';
import { IncomeSplit, PocketId, RewardIconKey, RewardTarget } from '../types/finance';
import {
  POCKET_META,
  AddExpensePayload,
  AddIncomePayload,
  AddRewardTargetPayload,
  TransferPayload,
} from '../store/useFinanceStore';
import { formatCurrencyInput, formatRupiah, parseCurrencyInput } from '../utils/format';
import { resizeImageFileToDataUrl } from '../utils/image';

const INCOME_CATEGORIES: DropdownOption<string>[] = [
  { value: 'Gaji', label: 'Gaji & Honor', description: 'Pendapatan rutin bulanan atau mingguan' },
  { value: 'Freelance', label: 'Proyek & Usaha', description: 'Hasil kerja sampingan atau penjualan' },
  { value: 'Bonus', label: 'Bonus & Insentif', description: 'Tunjangan, komisi, atau bagi hasil' },
  { value: 'Hadiah', label: 'Hadiah & Kiriman', description: 'Transfer keluarga atau apresiasi' },
  { value: 'Lainnya', label: 'Pemasukan Lainnya', description: 'Sumber dana masuk lain' },
];

const EXPENSE_CATEGORIES: DropdownOption<string>[] = [
  { value: 'Makanan & Minuman', label: 'Makanan & Minuman', description: 'Makan harian, kopi, atau belanja dapur' },
  { value: 'Kebutuhan Harian', label: 'Kebutuhan Harian', description: 'Perlengkapan rumah dan harian' },
  { value: 'Transportasi', label: 'Transportasi', description: 'BBM, ojek online, parkir, atau tiket' },
  { value: 'Tagihan', label: 'Tagihan & Langganan', description: 'Listrik, internet, pulsa, atau sewa' },
  { value: 'Kesehatan', label: 'Kesehatan', description: 'Obat, olahraga, atau pemeriksaan' },
  { value: 'Belanja', label: 'Belanja Pribadi', description: 'Pakaian atau barang non-reward' },
  { value: 'Lainnya', label: 'Pengeluaran Lainnya', description: 'Biaya lain-lain' },
];

export const REWARD_ICON_OPTIONS: DropdownOption<RewardIconKey>[] = [
  { value: 'gadget', label: 'Gadget & Elektronik', icon: <RewardCategoryIcon icon="gadget" size={18} /> },
  { value: 'fashion', label: 'Pakaian & Sepatu', icon: <RewardCategoryIcon icon="fashion" size={18} /> },
  { value: 'travel', label: 'Liburan & Perjalanan', icon: <RewardCategoryIcon icon="travel" size={18} /> },
  { value: 'kuliner', label: 'Kafe & Kuliner', icon: <RewardCategoryIcon icon="kuliner" size={18} /> },
  { value: 'hobi', label: 'Olahraga & Hobi', icon: <RewardCategoryIcon icon="hobi" size={18} /> },
  { value: 'kesehatan', label: 'Perawatan & Kesehatan', icon: <RewardCategoryIcon icon="kesehatan" size={18} /> },
  { value: 'hadiah', label: 'Self-Reward Umum', icon: <RewardCategoryIcon icon="hadiah" size={18} /> },
];

function pocketIcon(id: PocketId) {
  if (id === 'pegangan') return <WalletIcon size={17} />;
  if (id === 'tabungan') return <CashVaultIcon size={17} />;
  return <GiftRewardIcon size={17} />;
}

interface IncomeModalProps {
  open: boolean;
  onClose: () => void;
  defaultSplit: IncomeSplit;
  onSubmit: (payload: AddIncomePayload) => { ok: boolean; error?: string };
}

export const IncomeModal: React.FC<IncomeModalProps> = ({
  open,
  onClose,
  defaultSplit,
  onSubmit,
}) => {
  const [amountRaw, setAmountRaw] = useState('');
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState('Gaji');
  const [mode, setMode] = useState<'split' | 'single'>('split');
  const [targetPocket, setTargetPocket] = useState<PocketId>('pegangan');
  const [split, setSplit] = useState<IncomeSplit>(defaultSplit);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (open) {
      setAmountRaw('');
      setTitle('');
      setCategory('Gaji');
      setMode('split');
      setTargetPocket('pegangan');
      setSplit(defaultSplit);
      setError(null);
    }
  }, [open, defaultSplit]);

  const numericAmount = parseCurrencyInput(amountRaw);
  const splitSum = split.pegangan + split.tabungan + split.reward;

  const pocketOptions: DropdownOption<PocketId>[] = (['pegangan', 'tabungan', 'reward'] as PocketId[]).map(
    (id) => ({
      value: id,
      label: POCKET_META[id].label,
      description: POCKET_META[id].description,
      icon: pocketIcon(id),
    })
  );

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    const res = onSubmit({
      amount: numericAmount,
      title,
      category,
      mode,
      targetPocket: mode === 'single' ? targetPocket : undefined,
      split: mode === 'split' ? split : undefined,
    });
    if (!res.ok) {
      setError(res.error ?? 'Gagal menyimpan pemasukan.');
      return;
    }
    onClose();
  };

  return (
    <LiquidModal
      open={open}
      onClose={onClose}
      title="Catat Pemasukan"
      subtitle="Atur dana masuk ke satu pos atau bagi otomatis ke tiga pos"
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label htmlFor="income-amount" className="block text-[13px] font-semibold text-[#3F434D] mb-1.5">
            Nominal Pemasukan
          </label>
          <div className="relative">
            <span className="absolute left-4 top-1/2 -translate-y-1/2 text-[15px] font-bold text-[#525660]">
              Rp
            </span>
            <input
              id="income-amount"
              type="text"
              inputMode="numeric"
              value={amountRaw}
              onChange={(e) => {
                setAmountRaw(formatCurrencyInput(e.target.value));
                setError(null);
              }}
              placeholder="0"
              className="w-full min-h-[52px] pl-12 pr-4 rounded-2xl bg-white border border-[#DEDFE4] text-[20px] font-bold text-[#0B0C0F] tabular-nums focus:border-[#0B0C0F]"
            />
          </div>
        </div>

        <div>
          <label htmlFor="income-title" className="block text-[13px] font-semibold text-[#3F434D] mb-1.5">
            Catatan Sumber (Opsional)
          </label>
          <input
            id="income-title"
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Contoh: Gaji bulan ini, proyek desain"
            className="w-full min-h-[48px] px-4 rounded-2xl bg-white border border-[#DEDFE4] text-[14px] font-medium text-[#0B0C0F] focus:border-[#0B0C0F]"
          />
        </div>

        <LiquidDropdown
          label="Kategori Pemasukan"
          options={INCOME_CATEGORIES}
          value={category}
          onChange={setCategory}
        />

        <div>
          <span className="block text-[13px] font-semibold text-[#3F434D] mb-1.5">
            Cara Alokasi Dana
          </span>
          <div className="grid grid-cols-2 gap-2 p-1 rounded-2xl bg-[#EFEFF2]">
            {(['split', 'single'] as const).map((m) => {
              const active = mode === m;
              return (
                <motion.button
                  key={m}
                  type="button"
                  whileTap={{ scale: 0.96 }}
                  onClick={() => {
                    setMode(m);
                    setError(null);
                  }}
                  className={`min-h-[44px] rounded-xl text-[13px] font-semibold transition-colors ${
                    active ? 'bg-[#282B34] text-white shadow-sm' : 'text-[#4B4F5A] hover:text-[#1C1F26]'
                  }`}
                >
                  {m === 'split' ? 'Bagi ke 3 Pos' : 'Masuk 1 Pos'}
                </motion.button>
              );
            })}
          </div>
        </div>

        {mode === 'single' ? (
          <LiquidDropdown
            label="Pilih Pos Tujuan"
            options={pocketOptions}
            value={targetPocket}
            onChange={setTargetPocket}
          />
        ) : (
          <div className="p-3.5 rounded-2xl bg-[#F5F5F7] border border-[#E5E6EB] space-y-3">
            <div className="flex items-center justify-between text-[13px]">
              <span className="font-semibold text-[#0B0C0F]">Persentase Pembagian</span>
              <span
                className={`font-bold tabular-nums ${
                  splitSum === 100 ? 'text-[#0B0C0F]' : 'text-[#9E1C2E]'
                }`}
              >
                Total {splitSum}%
              </span>
            </div>

            {(['pegangan', 'tabungan', 'reward'] as PocketId[]).map((key) => {
              const pct = split[key];
              const previewAmt = Math.round((numericAmount * pct) / 100);
              return (
                <div key={key} className="space-y-1">
                  <div className="flex items-center justify-between text-[13px]">
                    <label htmlFor={`split-${key}`} className="font-medium text-[#2E3139]">
                      {POCKET_META[key].shortLabel}
                    </label>
                    <div className="flex items-center gap-2 tabular-nums">
                      {numericAmount > 0 && (
                        <span className="text-[12px] text-[#525660]">{formatRupiah(previewAmt)}</span>
                      )}
                      <input
                        id={`split-${key}`}
                        type="number"
                        min={0}
                        max={100}
                        value={pct}
                        onChange={(e) => {
                          const val = Math.max(0, Math.min(100, Number(e.target.value) || 0));
                          setSplit((prev) => ({ ...prev, [key]: val }));
                          setError(null);
                        }}
                        className="w-16 min-h-[36px] px-2 rounded-lg bg-white border border-[#D8D9DF] text-right font-bold text-[#0B0C0F]"
                      />
                      <span className="text-[12px] font-semibold text-[#525660]">%</span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {error && (
          <div
            role="alert"
            className="flex items-start gap-2 p-3 rounded-xl bg-[#F9ECEF] border border-[#F0C4CD] text-[#9E1C2E] text-[13px] font-medium"
          >
            <AlertCircleIcon size={17} className="shrink-0 mt-0.5" />
            <span>{error}</span>
          </div>
        )}

        <LiquidButton type="submit" variant="primary" size="lg" fullWidth>
          Simpan Pemasukan
        </LiquidButton>
      </form>
    </LiquidModal>
  );
};

interface ExpenseModalProps {
  open: boolean;
  onClose: () => void;
  balances: Record<PocketId, number>;
  defaultPocket: PocketId;
  onSubmit: (payload: AddExpensePayload) => { ok: boolean; error?: string };
}

export const ExpenseModal: React.FC<ExpenseModalProps> = ({
  open,
  onClose,
  balances,
  defaultPocket,
  onSubmit,
}) => {
  const [amountRaw, setAmountRaw] = useState('');
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState('Makanan & Minuman');
  const [pocket, setPocket] = useState<PocketId>(defaultPocket);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (open) {
      setAmountRaw('');
      setTitle('');
      setCategory('Makanan & Minuman');
      setPocket(defaultPocket);
      setError(null);
    }
  }, [open, defaultPocket]);

  const pocketOptions: DropdownOption<PocketId>[] = (['pegangan', 'tabungan', 'reward'] as PocketId[]).map(
    (id) => ({
      value: id,
      label: POCKET_META[id].label,
      description: `Tersedia: ${formatRupiah(balances[id])}`,
      icon: pocketIcon(id),
    })
  );

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    const res = onSubmit({
      amount: parseCurrencyInput(amountRaw),
      title,
      category,
      pocket,
    });
    if (!res.ok) {
      setError(res.error ?? 'Gagal menyimpan pengeluaran.');
      return;
    }
    onClose();
  };

  return (
    <LiquidModal
      open={open}
      onClose={onClose}
      title="Catat Pengeluaran"
      subtitle="Pilih sumber pos dana agar saldo tercatat akurat"
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label htmlFor="expense-amount" className="block text-[13px] font-semibold text-[#3F434D] mb-1.5">
            Nominal Pengeluaran
          </label>
          <div className="relative">
            <span className="absolute left-4 top-1/2 -translate-y-1/2 text-[15px] font-bold text-[#525660]">
              Rp
            </span>
            <input
              id="expense-amount"
              type="text"
              inputMode="numeric"
              value={amountRaw}
              onChange={(e) => {
                setAmountRaw(formatCurrencyInput(e.target.value));
                setError(null);
              }}
              placeholder="0"
              className="w-full min-h-[52px] pl-12 pr-4 rounded-2xl bg-white border border-[#DEDFE4] text-[20px] font-bold text-[#0B0C0F] tabular-nums focus:border-[#0B0C0F]"
            />
          </div>
        </div>

        <div>
          <label htmlFor="expense-title" className="block text-[13px] font-semibold text-[#3F434D] mb-1.5">
            Keterangan (Opsional)
          </label>
          <input
            id="expense-title"
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Contoh: Makan siang, isi bensin"
            className="w-full min-h-[48px] px-4 rounded-2xl bg-white border border-[#DEDFE4] text-[14px] font-medium text-[#0B0C0F] focus:border-[#0B0C0F]"
          />
        </div>

        <LiquidDropdown
          label="Kategori Pengeluaran"
          options={EXPENSE_CATEGORIES}
          value={category}
          onChange={setCategory}
        />

        <LiquidDropdown
          label="Ambil dari Pos"
          options={pocketOptions}
          value={pocket}
          onChange={(val) => {
            setPocket(val);
            setError(null);
          }}
        />

        {error && (
          <div
            role="alert"
            className="flex items-start gap-2 p-3 rounded-xl bg-[#F9ECEF] border border-[#F0C4CD] text-[#9E1C2E] text-[13px] font-medium"
          >
            <AlertCircleIcon size={17} className="shrink-0 mt-0.5" />
            <span>{error}</span>
          </div>
        )}

        <LiquidButton type="submit" variant="solid-dark" size="lg" fullWidth>
          Simpan Pengeluaran
        </LiquidButton>
      </form>
    </LiquidModal>
  );
};

interface TransferModalProps {
  open: boolean;
  onClose: () => void;
  balances: Record<PocketId, number>;
  activeRewards: RewardTarget[];
  initialFrom?: PocketId;
  initialDestination?: string;
  onSubmit: (payload: TransferPayload) => { ok: boolean; error?: string };
}

export const TransferModal: React.FC<TransferModalProps> = ({
  open,
  onClose,
  balances,
  activeRewards,
  initialFrom = 'pegangan',
  initialDestination = 'pocket:reward',
  onSubmit,
}) => {
  const [fromPocket, setFromPocket] = useState<PocketId>(initialFrom);
  const [destination, setDestination] = useState<string>(initialDestination);
  const [amountRaw, setAmountRaw] = useState('');
  const [note, setNote] = useState('');
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (open) {
      setFromPocket(initialFrom);
      setDestination(initialDestination);
      setAmountRaw('');
      setNote('');
      setError(null);
    }
  }, [open, initialFrom, initialDestination]);

  const fromOptions: DropdownOption<PocketId>[] = (['pegangan', 'tabungan', 'reward'] as PocketId[]).map(
    (id) => ({
      value: id,
      label: POCKET_META[id].label,
      description: `Tersedia: ${formatRupiah(balances[id])}`,
      icon: pocketIcon(id),
    })
  );

  const destinationOptions: DropdownOption<string>[] = [
    ...(['pegangan', 'tabungan', 'reward'] as PocketId[])
      .filter((id) => id !== fromPocket)
      .map((id) => ({
        value: `pocket:${id}`,
        label: POCKET_META[id].label,
        description: `Saldo saat ini: ${formatRupiah(balances[id])}`,
        icon: pocketIcon(id),
      })),
    ...activeRewards.map((rw) => {
      const remaining = Math.max(0, rw.targetAmount - rw.allocatedAmount);
      return {
        value: `reward:${rw.id}`,
        label: `Target: ${rw.name}`,
        description: remaining > 0 ? `Kurang ${formatRupiah(remaining)}` : 'Target sudah tercapai',
        icon: <RewardCategoryIcon icon={rw.icon} size={17} />,
      };
    }),
  ];

  useEffect(() => {
    if (!destinationOptions.some((opt) => opt.value === destination) && destinationOptions[0]) {
      setDestination(destinationOptions[0].value);
    }
  }, [fromPocket, destination, destinationOptions]);

  const available = balances[fromPocket];

  const handleQuickPct = (pct: number) => {
    if (available <= 0) return;
    const val = Math.round((available * pct) / 100);
    setAmountRaw(formatCurrencyInput(String(val)));
    setError(null);
  };

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    const amount = parseCurrencyInput(amountRaw);
    const isRewardTarget = destination.startsWith('reward:');
    const targetId = isRewardTarget ? destination.replace('reward:', '') : undefined;
    const toPocket = isRewardTarget
      ? 'reward'
      : (destination.replace('pocket:', '') as PocketId);

    const res = onSubmit({
      amount,
      fromPocket,
      toPocket,
      toRewardTargetId: targetId,
      note,
    });
    if (!res.ok) {
      setError(res.error ?? 'Gagal memindahkan dana.');
      return;
    }
    onClose();
  };

  return (
    <LiquidModal
      open={open}
      onClose={onClose}
      title="Alokasi & Pindah Dana"
      subtitle="Pindahkan dana antar Pegangan, Tabungan Cash, dan Target Reward"
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <LiquidDropdown
          label="Dari Pos"
          options={fromOptions}
          value={fromPocket}
          onChange={(val) => {
            setFromPocket(val);
            setError(null);
          }}
        />

        <LiquidDropdown
          label="Pindahkan Ke"
          options={destinationOptions}
          value={destination}
          onChange={(val) => {
            setDestination(val);
            setError(null);
          }}
        />

        <div>
          <div className="flex items-center justify-between mb-1.5">
            <label htmlFor="transfer-amount" className="text-[13px] font-semibold text-[#3F434D]">
              Nominal Dipindahkan
            </label>
            <span className="text-[12px] font-semibold text-[#525660] tabular-nums">
              Tersedia {formatRupiah(available)}
            </span>
          </div>
          <div className="relative">
            <span className="absolute left-4 top-1/2 -translate-y-1/2 text-[15px] font-bold text-[#525660]">
              Rp
            </span>
            <input
              id="transfer-amount"
              type="text"
              inputMode="numeric"
              value={amountRaw}
              onChange={(e) => {
                setAmountRaw(formatCurrencyInput(e.target.value));
                setError(null);
              }}
              placeholder="0"
              className="w-full min-h-[52px] pl-12 pr-4 rounded-2xl bg-white border border-[#DEDFE4] text-[20px] font-bold text-[#0B0C0F] tabular-nums focus:border-[#0B0C0F]"
            />
          </div>

          <div className="grid grid-cols-4 gap-2 mt-2.5">
            {[25, 50, 75, 100].map((pct) => (
              <motion.button
                key={pct}
                type="button"
                disabled={available <= 0}
                whileTap={available > 0 ? { scale: 0.94 } : undefined}
                onClick={() => handleQuickPct(pct)}
                className="min-h-[40px] rounded-xl bg-[#EFEFF2] text-[#17191E] text-[12px] font-bold hover:bg-[#E4E5EA] disabled:opacity-40"
              >
                {pct === 100 ? 'Semua' : `${pct}%`}
              </motion.button>
            ))}
          </div>
        </div>

        <div>
          <label htmlFor="transfer-note" className="block text-[13px] font-semibold text-[#3F434D] mb-1.5">
            Catatan (Opsional)
          </label>
          <input
            id="transfer-note"
            type="text"
            value={note}
            onChange={(e) => setNote(e.target.value)}
            placeholder="Contoh: Sisihkan untuk tabungan cash"
            className="w-full min-h-[48px] px-4 rounded-2xl bg-white border border-[#DEDFE4] text-[14px] font-medium text-[#0B0C0F] focus:border-[#0B0C0F]"
          />
        </div>

        {error && (
          <div
            role="alert"
            className="flex items-start gap-2 p-3 rounded-xl bg-[#F9ECEF] border border-[#F0C4CD] text-[#9E1C2E] text-[13px] font-medium"
          >
            <AlertCircleIcon size={17} className="shrink-0 mt-0.5" />
            <span>{error}</span>
          </div>
        )}

        <LiquidButton type="submit" variant="primary" size="lg" fullWidth>
          Pindahkan Dana
        </LiquidButton>
      </form>
    </LiquidModal>
  );
};

interface AddRewardModalProps {
  open: boolean;
  onClose: () => void;
  balances: Record<PocketId, number>;
  onSubmit: (payload: AddRewardTargetPayload) => { ok: boolean; error?: string };
}

export const AddRewardModal: React.FC<AddRewardModalProps> = ({
  open,
  onClose,
  balances,
  onSubmit,
}) => {
  const [name, setName] = useState('');
  const [targetRaw, setTargetRaw] = useState('');
  const [icon, setIcon] = useState<RewardIconKey>('gadget');
  const [photoDataUrl, setPhotoDataUrl] = useState<string | null>(null);
  const [photoBusy, setPhotoBusy] = useState(false);
  const [initialRaw, setInitialRaw] = useState('');
  const [fromPocket, setFromPocket] = useState<PocketId>('reward');
  const [error, setError] = useState<string | null>(null);
  const photoInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (open) {
      setName('');
      setTargetRaw('');
      setIcon('gadget');
      setPhotoDataUrl(null);
      setPhotoBusy(false);
      setInitialRaw('');
      setFromPocket(balances.reward > 0 ? 'reward' : 'pegangan');
      setError(null);
    }
  }, [open, balances.reward]);

  const pocketOptions: DropdownOption<PocketId>[] = (['reward', 'pegangan', 'tabungan'] as PocketId[]).map(
    (id) => ({
      value: id,
      label: POCKET_META[id].label,
      description: `Tersedia: ${formatRupiah(balances[id])}`,
      icon: pocketIcon(id),
    })
  );

  const handlePhotoUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;
    setPhotoBusy(true);
    setError(null);
    try {
      const compressed = await resizeImageFileToDataUrl(file, 560, 340);
      setPhotoDataUrl(compressed);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal memproses foto reward.');
    } finally {
      setPhotoBusy(false);
    }
  };

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    const res = onSubmit({
      name,
      targetAmount: parseCurrencyInput(targetRaw),
      icon,
      photoDataUrl,
      initialAllocation: parseCurrencyInput(initialRaw),
      fromPocket,
    });
    if (!res.ok) {
      setError(res.error ?? 'Gagal membuat target reward.');
      return;
    }
    onClose();
  };

  return (
    <LiquidModal
      open={open}
      onClose={onClose}
      title="Buat Target Reward"
      subtitle="Tambahkan foto impian dan nominal target agar progres menabung makin jelas"
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        {/* Motivation Photo Upload */}
        <div>
          <span className="block text-[13px] font-semibold text-[#3F434D] mb-1.5">
            Foto Motivasi Reward (Opsional)
          </span>
          <input
            ref={photoInputRef}
            type="file"
            accept="image/*"
            onChange={handlePhotoUpload}
            className="sr-only"
            aria-label="Unggah foto motivasi target reward"
          />

          {photoDataUrl ? (
            <div className="relative rounded-2xl overflow-hidden border border-[#DEDFE4] bg-[#F5F5F7]">
              <img
                src={photoDataUrl}
                alt={name ? `Pratinjau foto target ${name}` : 'Pratinjau foto target reward'}
                width={560}
                height={340}
                className="w-full h-36 object-cover"
              />
              <div className="absolute bottom-2.5 right-2.5 flex items-center gap-1.5">
                <LiquidButton
                  variant="solid-dark"
                  size="sm"
                  onClick={() => photoInputRef.current?.click()}
                  className="min-h-[36px] px-3 text-[12px]"
                >
                  <CameraPhotoIcon size={14} />
                  <span>Ganti</span>
                </LiquidButton>
                <LiquidButton
                  variant="glass-light"
                  size="sm"
                  aria-label="Hapus foto target reward"
                  onClick={() => setPhotoDataUrl(null)}
                  className="min-h-[36px] px-2.5 text-[12px]"
                >
                  <TrashIcon size={14} />
                </LiquidButton>
              </div>
            </div>
          ) : (
            <motion.button
              type="button"
              disabled={photoBusy}
              whileHover={{ scale: 1.01 }}
              whileTap={{ scale: 0.98 }}
              onClick={() => photoInputRef.current?.click()}
              className="w-full min-h-[88px] rounded-2xl border border-dashed border-[#C7C9D1] bg-[#F7F7F9] hover:bg-[#EFEFF3] flex flex-col items-center justify-center gap-1.5 px-4 py-3 text-center transition-colors"
            >
              <span className="h-9 w-9 rounded-full bg-white border border-[#E2E3E8] text-[#17191E] flex items-center justify-center">
                <CameraPhotoIcon size={18} />
              </span>
              <span className="text-[13px] font-semibold text-[#0B0C0F]">
                {photoBusy ? 'Memproses foto...' : 'Unggah Foto Barang atau Impian'}
              </span>
              <span className="text-[11px] text-[#5A5E68]">
                Tampil di kartu reward supaya makin semangat menabung
              </span>
            </motion.button>
          )}
        </div>

        <div>
          <label htmlFor="reward-name" className="block text-[13px] font-semibold text-[#3F434D] mb-1.5">
            Nama Target Reward
          </label>
          <input
            id="reward-name"
            type="text"
            value={name}
            onChange={(e) => {
              setName(e.target.value);
              setError(null);
            }}
            placeholder="Contoh: Sepatu lari, Liburan akhir tahun"
            className="w-full min-h-[48px] px-4 rounded-2xl bg-white border border-[#DEDFE4] text-[14px] font-medium text-[#0B0C0F] focus:border-[#0B0C0F]"
          />
        </div>

        <LiquidDropdown
          label="Kategori & Ikon"
          options={REWARD_ICON_OPTIONS}
          value={icon}
          onChange={setIcon}
        />

        <div>
          <label htmlFor="reward-target" className="block text-[13px] font-semibold text-[#3F434D] mb-1.5">
            Nominal Target
          </label>
          <div className="relative">
            <span className="absolute left-4 top-1/2 -translate-y-1/2 text-[15px] font-bold text-[#525660]">
              Rp
            </span>
            <input
              id="reward-target"
              type="text"
              inputMode="numeric"
              value={targetRaw}
              onChange={(e) => {
                setTargetRaw(formatCurrencyInput(e.target.value));
                setError(null);
              }}
              placeholder="0"
              className="w-full min-h-[52px] pl-12 pr-4 rounded-2xl bg-white border border-[#DEDFE4] text-[20px] font-bold text-[#0B0C0F] tabular-nums focus:border-[#0B0C0F]"
            />
          </div>
        </div>

        <div className="p-3.5 rounded-2xl bg-[#F5F5F7] border border-[#E5E6EB] space-y-3">
          <div>
            <label htmlFor="reward-initial" className="block text-[13px] font-semibold text-[#3F434D] mb-1.5">
              Dana Awal Sekarang (Opsional)
            </label>
            <div className="relative">
              <span className="absolute left-4 top-1/2 -translate-y-1/2 text-[14px] font-bold text-[#525660]">
                Rp
              </span>
              <input
                id="reward-initial"
                type="text"
                inputMode="numeric"
                value={initialRaw}
                onChange={(e) => {
                  setInitialRaw(formatCurrencyInput(e.target.value));
                  setError(null);
                }}
                placeholder="0"
                className="w-full min-h-[46px] pl-11 pr-4 rounded-xl bg-white border border-[#DEDFE4] text-[16px] font-bold text-[#0B0C0F] tabular-nums"
              />
            </div>
          </div>

          {parseCurrencyInput(initialRaw) > 0 && (
            <LiquidDropdown
              label="Ambil Dana Awal dari"
              options={pocketOptions}
              value={fromPocket}
              onChange={setFromPocket}
            />
          )}
        </div>

        {error && (
          <div
            role="alert"
            className="flex items-start gap-2 p-3 rounded-xl bg-[#F9ECEF] border border-[#F0C4CD] text-[#9E1C2E] text-[13px] font-medium"
          >
            <AlertCircleIcon size={17} className="shrink-0 mt-0.5" />
            <span>{error}</span>
          </div>
        )}

        <LiquidButton type="submit" variant="primary" size="lg" fullWidth>
          Simpan Target Reward
        </LiquidButton>
      </form>
    </LiquidModal>
  );
};
