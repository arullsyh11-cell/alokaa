export type PocketId = 'pegangan' | 'tabungan' | 'reward';

export type TransactionType = 'pemasukan' | 'pengeluaran' | 'alokasi';

export type RewardIconKey =
  | 'gadget'
  | 'fashion'
  | 'travel'
  | 'kuliner'
  | 'hobi'
  | 'kesehatan'
  | 'hadiah';

export interface IncomeSplit {
  pegangan: number;
  tabungan: number;
  reward: number;
}

export interface Transaction {
  id: string;
  type: TransactionType;
  amount: number;
  title: string;
  category: string;
  date: string;
  pocket?: PocketId;
  fromPocket?: PocketId;
  toPocket?: PocketId;
  splitBreakdown?: IncomeSplit;
  rewardTargetId?: string;
}

export interface RewardTarget {
  id: string;
  name: string;
  targetAmount: number;
  allocatedAmount: number;
  icon: RewardIconKey;
  photoDataUrl?: string | null;
  createdAt: string;
  claimedAt?: string;
}

export interface UserProfile {
  name: string;
  roleLabel: string;
  avatarDataUrl: string | null;
}

export interface AppSettings {
  defaultSplit: IncomeSplit;
  numberFormat: 'full' | 'compact';
  defaultExpensePocket: 'pegangan' | 'tabungan';
}

export interface FinanceState {
  balances: Record<PocketId, number>;
  transactions: Transaction[];
  rewards: RewardTarget[];
  profile: UserProfile;
  settings: AppSettings;
}

export type ActiveTab = 'dashboard' | 'reward' | 'settings';
