import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  AppSettings,
  FinanceState,
  IncomeSplit,
  PocketId,
  RewardIconKey,
  RewardTarget,
  Transaction,
  UserProfile,
} from '../types/finance';

const STORAGE_KEY = 'alokaa_finance_state_v1';

export const POCKET_META: Record<PocketId, { label: string; shortLabel: string; description: string }> = {
  pegangan: {
    label: 'Pegangan Harian',
    shortLabel: 'Pegangan',
    description: 'Dana aktif untuk kebutuhan sehari-hari',
  },
  tabungan: {
    label: 'Tabungan Cash',
    shortLabel: 'Tabungan Cash',
    description: 'Simpanan tunai dan cadangan darurat',
  },
  reward: {
    label: 'Dana Reward',
    shortLabel: 'Reward',
    description: 'Dana khusus untuk mencapai target self-reward',
  },
};

export const INITIAL_FINANCE_STATE: FinanceState = {
  balances: {
    pegangan: 0,
    tabungan: 0,
    reward: 0,
  },
  transactions: [],
  rewards: [],
  profile: {
    name: '',
    roleLabel: '',
    avatarDataUrl: null,
  },
  settings: {
    defaultSplit: {
      pegangan: 60,
      tabungan: 25,
      reward: 15,
    },
    numberFormat: 'full',
    defaultExpensePocket: 'pegangan',
  },
};

function createId(prefix: string): string {
  return `${prefix}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 7)}`;
}

function isValidStateShape(data: unknown): data is FinanceState {
  if (!data || typeof data !== 'object') return false;
  const candidate = data as Record<string, unknown>;
  if (!candidate.balances || typeof candidate.balances !== 'object') return false;
  const bal = candidate.balances as Record<string, unknown>;
  if (
    typeof bal.pegangan !== 'number' ||
    typeof bal.tabungan !== 'number' ||
    typeof bal.reward !== 'number'
  ) {
    return false;
  }
  if (!Array.isArray(candidate.transactions) || !Array.isArray(candidate.rewards)) return false;
  if (!candidate.profile || typeof candidate.profile !== 'object') return false;
  if (!candidate.settings || typeof candidate.settings !== 'object') return false;
  return true;
}

export interface AddIncomePayload {
  amount: number;
  title: string;
  category: string;
  mode: 'single' | 'split';
  targetPocket?: PocketId;
  split?: IncomeSplit;
}

export interface AddExpensePayload {
  amount: number;
  title: string;
  category: string;
  pocket: PocketId;
}

export interface TransferPayload {
  amount: number;
  fromPocket: PocketId;
  toPocket: PocketId;
  toRewardTargetId?: string;
  note?: string;
}

export interface AddRewardTargetPayload {
  name: string;
  targetAmount: number;
  icon: RewardIconKey;
  photoDataUrl?: string | null;
  initialAllocation?: number;
  fromPocket?: PocketId;
}

export function useFinanceStore() {
  const [state, setState] = useState<FinanceState>(INITIAL_FINANCE_STATE);
  const [isHydrating, setIsHydrating] = useState(true);
  const [storageError, setStorageError] = useState<string | null>(null);

  const hydrate = useCallback(() => {
    setIsHydrating(true);
    setStorageError(null);
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed: unknown = JSON.parse(raw);
        if (isValidStateShape(parsed)) {
          setState(parsed);
        } else {
          setStorageError('Format data lokal tidak dikenali. Kamu bisa memuat ulang atau reset data di Pengaturan.');
        }
      } else {
        setState(INITIAL_FINANCE_STATE);
      }
    } catch {
      setStorageError('Gagal membaca penyimpanan lokal browser. Periksa izin penyimpanan lalu coba lagi.');
    } finally {
      setIsHydrating(false);
    }
  }, []);

  useEffect(() => {
    hydrate();
  }, [hydrate]);

  const persist = useCallback((next: FinanceState) => {
    setState(next);
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
      setStorageError(null);
    } catch {
      setStorageError('Penyimpanan browser penuh atau dibatasi. Foto profil berukuran besar dapat dikurangi di Pengaturan.');
    }
  }, []);

  const addIncome = useCallback(
    (payload: AddIncomePayload): { ok: boolean; error?: string } => {
      const amount = Math.round(payload.amount);
      if (!Number.isFinite(amount) || amount <= 0) {
        return { ok: false, error: 'Masukkan nominal pemasukan lebih dari Rp 0.' };
      }

      const nextBalances = { ...state.balances };
      let splitBreakdown: IncomeSplit | undefined;
      let singlePocket: PocketId | undefined;

      if (payload.mode === 'split') {
        const split = payload.split ?? state.settings.defaultSplit;
        const totalPct = split.pegangan + split.tabungan + split.reward;
        if (totalPct !== 100) {
          return { ok: false, error: 'Total persentase pembagian harus tepat 100%.' };
        }
        const peganganAmt = Math.round((amount * split.pegangan) / 100);
        const tabunganAmt = Math.round((amount * split.tabungan) / 100);
        const rewardAmt = amount - peganganAmt - tabunganAmt;

        nextBalances.pegangan += peganganAmt;
        nextBalances.tabungan += tabunganAmt;
        nextBalances.reward += rewardAmt;
        splitBreakdown = {
          pegangan: peganganAmt,
          tabungan: tabunganAmt,
          reward: rewardAmt,
        };
      } else {
        singlePocket = payload.targetPocket ?? 'pegangan';
        nextBalances[singlePocket] += amount;
      }

      const tx: Transaction = {
        id: createId('tx'),
        type: 'pemasukan',
        amount,
        title: payload.title.trim() || payload.category,
        category: payload.category,
        date: new Date().toISOString(),
        pocket: singlePocket,
        splitBreakdown,
      };

      persist({
        ...state,
        balances: nextBalances,
        transactions: [tx, ...state.transactions],
      });
      return { ok: true };
    },
    [persist, state]
  );

  const addExpense = useCallback(
    (payload: AddExpensePayload): { ok: boolean; error?: string } => {
      const amount = Math.round(payload.amount);
      if (!Number.isFinite(amount) || amount <= 0) {
        return { ok: false, error: 'Masukkan nominal pengeluaran lebih dari Rp 0.' };
      }
      const available = state.balances[payload.pocket];
      if (amount > available) {
        return {
          ok: false,
          error: `Saldo ${POCKET_META[payload.pocket].shortLabel} tidak cukup (tersedia Rp ${available.toLocaleString('id-ID')}).`,
        };
      }

      const nextBalances = {
        ...state.balances,
        [payload.pocket]: available - amount,
      };

      const tx: Transaction = {
        id: createId('tx'),
        type: 'pengeluaran',
        amount,
        title: payload.title.trim() || payload.category,
        category: payload.category,
        date: new Date().toISOString(),
        pocket: payload.pocket,
      };

      persist({
        ...state,
        balances: nextBalances,
        transactions: [tx, ...state.transactions],
      });
      return { ok: true };
    },
    [persist, state]
  );

  const transferFunds = useCallback(
    (payload: TransferPayload): { ok: boolean; error?: string } => {
      const amount = Math.round(payload.amount);
      if (!Number.isFinite(amount) || amount <= 0) {
        return { ok: false, error: 'Masukkan nominal alokasi lebih dari Rp 0.' };
      }
      const available = state.balances[payload.fromPocket];
      if (amount > available) {
        return {
          ok: false,
          error: `Saldo ${POCKET_META[payload.fromPocket].shortLabel} tidak cukup (tersedia Rp ${available.toLocaleString('id-ID')}).`,
        };
      }

      if (payload.toRewardTargetId) {
        const target = state.rewards.find((r) => r.id === payload.toRewardTargetId && !r.claimedAt);
        if (!target) {
          return { ok: false, error: 'Target reward yang dipilih tidak ditemukan.' };
        }
        const nextBalances = {
          ...state.balances,
          [payload.fromPocket]: available - amount,
        };
        const nextRewards = state.rewards.map((item) =>
          item.id === target.id
            ? { ...item, allocatedAmount: item.allocatedAmount + amount }
            : item
        );
        const tx: Transaction = {
          id: createId('tx'),
          type: 'alokasi',
          amount,
          title: payload.note?.trim() || `Alokasi ke Reward: ${target.name}`,
          category: 'Alokasi Reward',
          date: new Date().toISOString(),
          fromPocket: payload.fromPocket,
          toPocket: 'reward',
          rewardTargetId: target.id,
        };

        persist({
          ...state,
          balances: nextBalances,
          rewards: nextRewards,
          transactions: [tx, ...state.transactions],
        });
        return { ok: true };
      }

      if (payload.fromPocket === payload.toPocket) {
        return { ok: false, error: 'Pos asal dan pos tujuan tidak boleh sama.' };
      }

      const nextBalances = {
        ...state.balances,
        [payload.fromPocket]: available - amount,
        [payload.toPocket]: state.balances[payload.toPocket] + amount,
      };

      const tx: Transaction = {
        id: createId('tx'),
        type: 'alokasi',
        amount,
        title:
          payload.note?.trim() ||
          `Pindah ${POCKET_META[payload.fromPocket].shortLabel} ke ${POCKET_META[payload.toPocket].shortLabel}`,
        category: 'Alokasi Pos',
        date: new Date().toISOString(),
        fromPocket: payload.fromPocket,
        toPocket: payload.toPocket,
      };

      persist({
        ...state,
        balances: nextBalances,
        transactions: [tx, ...state.transactions],
      });
      return { ok: true };
    },
    [persist, state]
  );

  const deleteTransaction = useCallback(
    (txId: string) => {
      const targetTx = state.transactions.find((t) => t.id === txId);
      if (!targetTx) return;

      const nextBalances = { ...state.balances };
      let nextRewards = state.rewards;

      if (targetTx.type === 'pemasukan') {
        if (targetTx.splitBreakdown) {
          nextBalances.pegangan = Math.max(0, nextBalances.pegangan - targetTx.splitBreakdown.pegangan);
          nextBalances.tabungan = Math.max(0, nextBalances.tabungan - targetTx.splitBreakdown.tabungan);
          nextBalances.reward = Math.max(0, nextBalances.reward - targetTx.splitBreakdown.reward);
        } else if (targetTx.pocket) {
          nextBalances[targetTx.pocket] = Math.max(0, nextBalances[targetTx.pocket] - targetTx.amount);
        }
      } else if (targetTx.type === 'pengeluaran' && targetTx.pocket) {
        nextBalances[targetTx.pocket] += targetTx.amount;
      } else if (targetTx.type === 'alokasi' && targetTx.fromPocket) {
        if (targetTx.rewardTargetId) {
          nextRewards = state.rewards.map((item) =>
            item.id === targetTx.rewardTargetId && !item.claimedAt
              ? { ...item, allocatedAmount: Math.max(0, item.allocatedAmount - targetTx.amount) }
              : item
          );
          nextBalances[targetTx.fromPocket] += targetTx.amount;
        } else if (targetTx.toPocket) {
          nextBalances[targetTx.toPocket] = Math.max(0, nextBalances[targetTx.toPocket] - targetTx.amount);
          nextBalances[targetTx.fromPocket] += targetTx.amount;
        }
      }

      persist({
        ...state,
        balances: nextBalances,
        rewards: nextRewards,
        transactions: state.transactions.filter((t) => t.id !== txId),
      });
    },
    [persist, state]
  );

  const addRewardTarget = useCallback(
    (payload: AddRewardTargetPayload): { ok: boolean; error?: string } => {
      const name = payload.name.trim();
      const targetAmount = Math.round(payload.targetAmount);
      const initialAllocation = Math.round(payload.initialAllocation ?? 0);

      if (!name) {
        return { ok: false, error: 'Isi nama target reward terlebih dahulu.' };
      }
      if (!Number.isFinite(targetAmount) || targetAmount <= 0) {
        return { ok: false, error: 'Target nominal harus lebih dari Rp 0.' };
      }
      if (initialAllocation < 0) {
        return { ok: false, error: 'Dana awal tidak boleh negatif.' };
      }

      const nextBalances = { ...state.balances };
      let nextTransactions = state.transactions;
      const fromPocket = payload.fromPocket ?? 'reward';

      if (initialAllocation > 0) {
        if (initialAllocation > nextBalances[fromPocket]) {
          return {
            ok: false,
            error: `Saldo ${POCKET_META[fromPocket].shortLabel} tidak cukup untuk dana awal target ini.`,
          };
        }
        nextBalances[fromPocket] -= initialAllocation;
      }

      const newReward: RewardTarget = {
        id: createId('rw'),
        name,
        targetAmount,
        allocatedAmount: initialAllocation,
        icon: payload.icon,
        photoDataUrl: payload.photoDataUrl ?? null,
        createdAt: new Date().toISOString(),
      };

      if (initialAllocation > 0) {
        const tx: Transaction = {
          id: createId('tx'),
          type: 'alokasi',
          amount: initialAllocation,
          title: `Dana awal Reward: ${name}`,
          category: 'Alokasi Reward',
          date: new Date().toISOString(),
          fromPocket,
          toPocket: 'reward',
          rewardTargetId: newReward.id,
        };
        nextTransactions = [tx, ...nextTransactions];
      }

      persist({
        ...state,
        balances: nextBalances,
        rewards: [newReward, ...state.rewards],
        transactions: nextTransactions,
      });
      return { ok: true };
    },
    [persist, state]
  );

  const claimRewardTarget = useCallback(
    (rewardId: string): { ok: boolean; error?: string } => {
      const reward = state.rewards.find((r) => r.id === rewardId);
      if (!reward || reward.claimedAt) {
        return { ok: false, error: 'Target reward tidak dapat diklaim.' };
      }
      if (reward.allocatedAmount <= 0) {
        return { ok: false, error: 'Tambahkan dana terlebih dahulu sebelum mengklaim reward.' };
      }

      const nextRewards = state.rewards.map((item) =>
        item.id === rewardId ? { ...item, claimedAt: new Date().toISOString() } : item
      );

      const tx: Transaction = {
        id: createId('tx'),
        type: 'pengeluaran',
        amount: reward.allocatedAmount,
        title: `Klaim Reward: ${reward.name}`,
        category: 'Reward',
        date: new Date().toISOString(),
        rewardTargetId: reward.id,
      };

      persist({
        ...state,
        rewards: nextRewards,
        transactions: [tx, ...state.transactions],
      });
      return { ok: true };
    },
    [persist, state]
  );

  const updateRewardPhoto = useCallback(
    (rewardId: string, photoDataUrl: string | null) => {
      persist({
        ...state,
        rewards: state.rewards.map((item) =>
          item.id === rewardId ? { ...item, photoDataUrl } : item
        ),
      });
    },
    [persist, state]
  );

  const deleteRewardTarget = useCallback(
    (rewardId: string) => {
      const reward = state.rewards.find((r) => r.id === rewardId);
      if (!reward) return;

      const nextBalances = { ...state.balances };
      if (!reward.claimedAt && reward.allocatedAmount > 0) {
        nextBalances.reward += reward.allocatedAmount;
      }

      persist({
        ...state,
        balances: nextBalances,
        rewards: state.rewards.filter((r) => r.id !== rewardId),
      });
    },
    [persist, state]
  );

  const updateProfile = useCallback(
    (partial: Partial<UserProfile>) => {
      persist({
        ...state,
        profile: { ...state.profile, ...partial },
      });
    },
    [persist, state]
  );

  const updateSettings = useCallback(
    (partial: Partial<AppSettings>) => {
      persist({
        ...state,
        settings: { ...state.settings, ...partial },
      });
    },
    [persist, state]
  );

  const exportBackupJson = useCallback(() => {
    return JSON.stringify(state, null, 2);
  }, [state]);

  const importBackupJson = useCallback(
    (raw: string): { ok: boolean; error?: string } => {
      try {
        const parsed: unknown = JSON.parse(raw);
        if (!isValidStateShape(parsed)) {
          return { ok: false, error: 'File JSON tidak sesuai struktur cadangan Alokaa.' };
        }
        persist(parsed);
        return { ok: true };
      } catch {
        return { ok: false, error: 'File tidak dapat dibaca sebagai JSON yang valid.' };
      }
    },
    [persist]
  );

  const resetAllData = useCallback(() => {
    persist(INITIAL_FINANCE_STATE);
  }, [persist]);

  const metrics = useMemo(() => {
    const activeRewards = state.rewards.filter((r) => !r.claimedAt);
    const allocatedInRewards = activeRewards.reduce((acc, r) => acc + r.allocatedAmount, 0);
    const totalRewardPool = state.balances.reward + allocatedInRewards;
    const totalBalance = state.balances.pegangan + state.balances.tabungan + totalRewardPool;

    const now = new Date();
    const thisMonthTx = state.transactions.filter((tx) => {
      const d = new Date(tx.date);
      return d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear();
    });

    const monthlyIncome = thisMonthTx
      .filter((tx) => tx.type === 'pemasukan')
      .reduce((acc, tx) => acc + tx.amount, 0);

    const monthlyExpense = thisMonthTx
      .filter((tx) => tx.type === 'pengeluaran')
      .reduce((acc, tx) => acc + tx.amount, 0);

    const rewardTargetTotal = activeRewards.reduce((acc, r) => acc + r.targetAmount, 0);
    const overallRewardPercent =
      rewardTargetTotal > 0 ? Math.min(100, (allocatedInRewards / rewardTargetTotal) * 100) : 0;

    return {
      activeRewards,
      allocatedInRewards,
      totalRewardPool,
      totalBalance,
      monthlyIncome,
      monthlyExpense,
      rewardTargetTotal,
      overallRewardPercent,
    };
  }, [state]);

  return {
    state,
    metrics,
    isHydrating,
    storageError,
    dismissStorageError: () => setStorageError(null),
    retryHydrate: hydrate,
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
  };
}
