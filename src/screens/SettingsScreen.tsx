import React, { useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import {
  AlertCircleIcon,
  AlokaaLogo,
  CheckIcon,
  DownloadIcon,
  InstallPwaIcon,
  TrashIcon,
  UploadIcon,
} from '../components/Icons';
import { LiquidButton } from '../components/LiquidButton';
import { DropdownOption, LiquidDropdown } from '../components/LiquidDropdown';
import { LiquidModal } from '../components/LiquidModal';
import { AppSettings, FinanceState, IncomeSplit, PocketId, UserProfile } from '../types/finance';
import { POCKET_META } from '../store/useFinanceStore';
import { getInitials } from '../utils/format';
import { resizeImageFileToDataUrl } from '../utils/image';

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
}

interface SettingsScreenProps {
  state: FinanceState;
  installPrompt: BeforeInstallPromptEvent | null;
  onPromptInstall: () => Promise<void>;
  onUpdateProfile: (partial: Partial<UserProfile>) => void;
  onUpdateSettings: (partial: Partial<AppSettings>) => void;
  onExportBackup: () => string;
  onImportBackup: (raw: string) => { ok: boolean; error?: string };
  onResetAllData: () => void;
}

const NUMBER_FORMAT_OPTIONS: DropdownOption<'full' | 'compact'>[] = [
  { value: 'full', label: 'Lengkap (Rp 1.500.000)', description: 'Tampilkan seluruh digit nominal' },
  { value: 'compact', label: 'Ringkas (Rp 1,5 jt)', description: 'Ringkas nominal besar pada kartu' },
];

const EXPENSE_POCKET_OPTIONS: DropdownOption<'pegangan' | 'tabungan'>[] = [
  { value: 'pegangan', label: 'Pegangan Harian', description: 'Sumber pengeluaran utama sehari-hari' },
  { value: 'tabungan', label: 'Tabungan Cash', description: 'Gunakan simpanan cash sebagai default' },
];

const SPLIT_PRESETS: { label: string; split: IncomeSplit }[] = [
  { label: '60 / 25 / 15', split: { pegangan: 60, tabungan: 25, reward: 15 } },
  { label: '50 / 30 / 20', split: { pegangan: 50, tabungan: 30, reward: 20 } },
  { label: '70 / 20 / 10', split: { pegangan: 70, tabungan: 20, reward: 10 } },
];

export const SettingsScreen: React.FC<SettingsScreenProps> = ({
  state,
  installPrompt,
  onPromptInstall,
  onUpdateProfile,
  onUpdateSettings,
  onExportBackup,
  onImportBackup,
  onResetAllData,
}) => {
  const [nameInput, setNameInput] = useState(state.profile.name);
  const [roleInput, setRoleInput] = useState(state.profile.roleLabel);
  const [splitDraft, setSplitDraft] = useState<IncomeSplit>(state.settings.defaultSplit);
  const [profileSaved, setProfileSaved] = useState(false);
  const [splitSaved, setSplitSaved] = useState(false);
  const [photoBusy, setPhotoBusy] = useState(false);
  const [statusMessage, setStatusMessage] = useState<{ type: 'ok' | 'error'; text: string } | null>(null);
  const [resetModalOpen, setResetModalOpen] = useState(false);

  const photoInputRef = useRef<HTMLInputElement>(null);
  const importInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    setNameInput(state.profile.name);
    setRoleInput(state.profile.roleLabel);
  }, [state.profile.name, state.profile.roleLabel]);

  useEffect(() => {
    setSplitDraft(state.settings.defaultSplit);
  }, [state.settings.defaultSplit]);

  const splitTotal = splitDraft.pegangan + splitDraft.tabungan + splitDraft.reward;

  const isStandalone =
    typeof window !== 'undefined' &&
    (window.matchMedia('(display-mode: standalone)').matches ||
      (window.navigator as Navigator & { standalone?: boolean }).standalone === true);

  const handleSaveProfile = (event: React.FormEvent) => {
    event.preventDefault();
    onUpdateProfile({
      name: nameInput.trim(),
      roleLabel: roleInput.trim(),
    });
    setProfileSaved(true);
    setTimeout(() => setProfileSaved(false), 2200);
  };

  const handlePhotoChange = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;
    setPhotoBusy(true);
    setStatusMessage(null);
    try {
      const dataUrl = await resizeImageFileToDataUrl(file, 240, 240);
      onUpdateProfile({ avatarDataUrl: dataUrl });
      setStatusMessage({ type: 'ok', text: 'Foto profil berhasil diperbarui.' });
    } catch (err) {
      setStatusMessage({
        type: 'error',
        text: err instanceof Error ? err.message : 'Gagal memproses foto profil.',
      });
    } finally {
      setPhotoBusy(false);
    }
  };

  const handleSaveSplit = () => {
    if (splitTotal !== 100) {
      setStatusMessage({ type: 'error', text: 'Total pembagian otomatis harus tepat 100%.' });
      return;
    }
    onUpdateSettings({ defaultSplit: splitDraft });
    setStatusMessage(null);
    setSplitSaved(true);
    setTimeout(() => setSplitSaved(false), 2200);
  };

  const handleExport = () => {
    const json = onExportBackup();
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    const dateStamp = new Date().toISOString().slice(0, 10);
    link.href = url;
    link.download = `alokaa-backup-${dateStamp}.json`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    setStatusMessage({ type: 'ok', text: `Cadangan alokaa-backup-${dateStamp}.json berhasil diunduh.` });
  };

  const handleImportFile = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;
    const reader = new FileReader();
    reader.onerror = () => {
      setStatusMessage({ type: 'error', text: 'Gagal membaca file cadangan.' });
    };
    reader.onload = () => {
      const res = onImportBackup(String(reader.result ?? ''));
      if (!res.ok) {
        setStatusMessage({ type: 'error', text: res.error ?? 'Impor data gagal.' });
      } else {
        setStatusMessage({ type: 'ok', text: 'Data cadangan berhasil dipulihkan.' });
      }
    };
    reader.readAsText(file);
  };

  return (
    <div className="min-h-[100dvh] flex flex-col bg-[#F5F5F7]">
      {/* Curved-Bottom Obsidian Profile Hero */}
      <section
        aria-label="Profil pengguna"
        className="hero-obsidian relative z-10 rounded-b-[34px] px-5 pt-[max(1.25rem,env(safe-area-inset-top))] pb-6 text-white"
      >
        <header className="flex items-center justify-between">
          <div>
            <h1 className="text-[20px] font-bold tracking-tight text-white">Pengaturan & Profil</h1>
            <p className="text-[12px] text-neutral-400 mt-0.5">Identitas, aturan alokasi, dan data lokal</p>
          </div>
          <AlokaaLogo size={32} />
        </header>

        {/* Profile Identity Card */}
        <div className="mt-5 liquid-glass-dark rounded-[26px] p-4 flex items-center gap-4">
          <div className="relative h-20 w-20 rounded-full bg-white/12 border border-white/25 overflow-hidden flex items-center justify-center shrink-0">
            {state.profile.avatarDataUrl ? (
              <img
                src={state.profile.avatarDataUrl}
                alt={state.profile.name ? `Foto profil ${state.profile.name}` : 'Foto profil pengguna'}
                width={80}
                height={80}
                className="h-full w-full object-cover"
              />
            ) : (
              <span className="text-[24px] font-bold text-white">
                {getInitials(state.profile.name)}
              </span>
            )}
          </div>

          <div className="min-w-0 flex-1">
            <p className="text-[17px] font-bold text-white truncate">
              {state.profile.name || 'Nama Belum Diatur'}
            </p>
            <p className="text-[12px] text-neutral-300 truncate mt-0.5">
              {state.profile.roleLabel || 'Atur nama dan fokus keuanganmu'}
            </p>

            <div className="mt-3 flex flex-wrap items-center gap-2">
              <input
                ref={photoInputRef}
                type="file"
                accept="image/*"
                onChange={handlePhotoChange}
                className="sr-only"
                aria-label="Unggah foto profil"
              />
              <LiquidButton
                variant="glass-dark"
                size="sm"
                disabled={photoBusy}
                onClick={() => photoInputRef.current?.click()}
                className="min-h-[38px] text-[12px] px-3"
              >
                <UploadIcon size={15} />
                <span>{photoBusy ? 'Memproses...' : 'Ganti Foto'}</span>
              </LiquidButton>

              {state.profile.avatarDataUrl && (
                <motion.button
                  type="button"
                  whileTap={{ scale: 0.94 }}
                  onClick={() => onUpdateProfile({ avatarDataUrl: null })}
                  className="min-h-[38px] px-3 rounded-xl bg-white/10 text-neutral-200 hover:bg-white/18 text-[12px] font-semibold"
                >
                  Hapus Foto
                </motion.button>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Clean White Settings Canvas */}
      <section aria-label="Opsi pengaturan aplikasi" className="flex-1 px-5 pt-5 pb-28 space-y-4">
        {statusMessage && (
          <div
            role={statusMessage.type === 'error' ? 'alert' : 'status'}
            className={`flex items-start gap-2.5 p-3.5 rounded-2xl text-[13px] font-medium border ${
              statusMessage.type === 'error'
                ? 'bg-[#FAF2F4] border-[#EED4DA] text-[#962336]'
                : 'bg-[#282B34] border-[#282B34] text-white'
            }`}
          >
            {statusMessage.type === 'error' ? (
              <AlertCircleIcon size={17} className="shrink-0 mt-0.5" />
            ) : (
              <CheckIcon size={17} className="shrink-0 mt-0.5" />
            )}
            <span>{statusMessage.text}</span>
          </div>
        )}

        {/* Edit Profile Form */}
        <form
          onSubmit={handleSaveProfile}
          className="rounded-[24px] bg-white border border-[#E6E7EC] p-4 space-y-3.5"
        >
          <h2 className="text-[15px] font-bold text-[#0B0C0F]">Identitas Profil</h2>
          <div>
            <label htmlFor="profile-name" className="block text-[13px] font-semibold text-[#3F434D] mb-1">
              Nama Panggilan
            </label>
            <input
              id="profile-name"
              type="text"
              value={nameInput}
              onChange={(e) => setNameInput(e.target.value)}
              placeholder="Nama Anda"
              className="w-full min-h-[46px] px-3.5 rounded-xl bg-[#F7F7F9] border border-[#DEDFE4] text-[14px] font-medium text-[#0B0C0F]"
            />
          </div>
          <div>
            <label htmlFor="profile-role" className="block text-[13px] font-semibold text-[#3F434D] mb-1">
              Catatan Fokus Keuangan (Opsional)
            </label>
            <input
              id="profile-role"
              type="text"
              value={roleInput}
              onChange={(e) => setRoleInput(e.target.value)}
              placeholder="Contoh: Dana darurat & self-reward bulanan"
              className="w-full min-h-[46px] px-3.5 rounded-xl bg-[#F7F7F9] border border-[#DEDFE4] text-[14px] font-medium text-[#0B0C0F]"
            />
          </div>
          <LiquidButton type="submit" variant="primary" size="md" fullWidth>
            {profileSaved ? (
              <>
                <CheckIcon size={16} />
                <span>Profil Tersimpan</span>
              </>
            ) : (
              <span>Simpan Profil</span>
            )}
          </LiquidButton>
        </form>

        {/* Auto-Split Allocation Rules */}
        <div className="rounded-[24px] bg-white border border-[#E6E7EC] p-4 space-y-3.5">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-[15px] font-bold text-[#0B0C0F]">Aturan Bagi Otomatis</h2>
              <p className="text-[12px] text-[#5A5E68]">Dipakai otomatis saat mencatat pemasukan</p>
            </div>
            <span
              className={`text-[13px] font-bold tabular-nums px-2.5 py-1 rounded-full border ${
                splitTotal === 100
                  ? 'bg-[#EFEFF3] text-[#282B34] border-[#DFDFE6]'
                  : 'bg-[#FAF2F4] text-[#962336] border-[#EED4DA]'
              }`}
            >
              {splitTotal}%
            </span>
          </div>

          <div className="flex flex-wrap gap-2">
            {SPLIT_PRESETS.map((preset) => (
              <motion.button
                key={preset.label}
                type="button"
                whileTap={{ scale: 0.94 }}
                onClick={() => setSplitDraft(preset.split)}
                className="min-h-[38px] px-3 rounded-xl bg-[#EFEFF2] text-[#17191E] text-[12px] font-bold hover:bg-[#E4E5EA]"
              >
                {preset.label}
              </motion.button>
            ))}
          </div>

          {(['pegangan', 'tabungan', 'reward'] as PocketId[]).map((key) => (
            <div key={key} className="space-y-1.5">
              <div className="flex justify-between text-[13px]">
                <label htmlFor={`default-split-${key}`} className="font-semibold text-[#2E3139]">
                  {POCKET_META[key].label}
                </label>
                <span className="font-bold text-[#0B0C0F] tabular-nums">{splitDraft[key]}%</span>
              </div>
              <input
                id={`default-split-${key}`}
                type="range"
                min={0}
                max={100}
                step={5}
                value={splitDraft[key]}
                onChange={(e) =>
                  setSplitDraft((prev) => ({
                    ...prev,
                    [key]: Number(e.target.value),
                  }))
                }
                className="alokaa-range"
              />
            </div>
          ))}

          <LiquidButton variant="primary" size="md" fullWidth onClick={handleSaveSplit}>
            {splitSaved ? (
              <>
                <CheckIcon size={16} />
                <span>Pembagian Tersimpan</span>
              </>
            ) : (
              <span>Simpan Pembagian Default</span>
            )}
          </LiquidButton>
        </div>

        {/* Custom Dropdown Preferences */}
        <div className="rounded-[24px] bg-white border border-[#E6E7EC] p-4 space-y-4">
          <h2 className="text-[15px] font-bold text-[#0B0C0F]">Preferensi Tampilan</h2>

          <LiquidDropdown
            label="Format Nominal"
            options={NUMBER_FORMAT_OPTIONS}
            value={state.settings.numberFormat}
            onChange={(val) => onUpdateSettings({ numberFormat: val })}
          />

          <LiquidDropdown
            label="Pos Default Pengeluaran"
            options={EXPENSE_POCKET_OPTIONS}
            value={state.settings.defaultExpensePocket}
            onChange={(val) => onUpdateSettings({ defaultExpensePocket: val })}
          />
        </div>

        {/* PWA Installation Card */}
        <div className="rounded-[24px] bg-white border border-[#E6E7EC] p-4 space-y-3">
          <div className="flex items-center gap-2.5">
            <span className="h-10 w-10 rounded-xl bg-[#F0F1F4] text-[#0B0C0F] flex items-center justify-center shrink-0">
              <InstallPwaIcon size={20} />
            </span>
            <div>
              <h2 className="text-[15px] font-bold text-[#0B0C0F]">Aplikasi Web (PWA)</h2>
              <p className="text-[12px] text-[#5A5E68]">
                {isStandalone
                  ? 'Alokaa sudah berjalan sebagai aplikasi terpasang'
                  : 'Pasang di layar utama agar bisa diakses cepat dan offline'}
              </p>
            </div>
          </div>

          {!isStandalone && installPrompt ? (
            <LiquidButton variant="primary" size="md" fullWidth onClick={onPromptInstall}>
              <InstallPwaIcon size={17} />
              <span>Pasang Alokaa ke Layar Utama</span>
            </LiquidButton>
          ) : !isStandalone ? (
            <p className="text-[12px] text-[#474B54] bg-[#F5F5F7] border border-[#E5E6EB] rounded-xl p-3 leading-relaxed">
              Di Chrome/Edge, klik ikon pasang di bilah alamat. Di Safari iOS, ketuk tombol Bagikan lalu pilih Tambahkan ke Layar Utama.
            </p>
          ) : null}
        </div>

        {/* Backup & Reset Data */}
        <div className="rounded-[24px] bg-white border border-[#E6E7EC] p-4 space-y-3">
          <h2 className="text-[15px] font-bold text-[#0B0C0F]">Cadangan & Data Lokal</h2>
          <p className="text-[12px] text-[#5A5E68]">
            Seluruh data disimpan secara privat di browser perangkat ini.
          </p>

          <div className="grid grid-cols-2 gap-2.5">
            <LiquidButton variant="glass-light" size="md" onClick={handleExport}>
              <DownloadIcon size={16} />
              <span>Ekspor JSON</span>
            </LiquidButton>

            <input
              ref={importInputRef}
              type="file"
              accept="application/json,.json"
              onChange={handleImportFile}
              className="sr-only"
              aria-label="Impor file cadangan JSON"
            />
            <LiquidButton
              variant="glass-light"
              size="md"
              onClick={() => importInputRef.current?.click()}
            >
              <UploadIcon size={16} />
              <span>Impor JSON</span>
            </LiquidButton>
          </div>

          <LiquidButton
            variant="danger"
            size="md"
            fullWidth
            onClick={() => setResetModalOpen(true)}
          >
            <TrashIcon size={16} />
            <span>Reset Semua Data</span>
          </LiquidButton>
        </div>
      </section>

      {/* Confirm Reset Modal */}
      <LiquidModal
        open={resetModalOpen}
        onClose={() => setResetModalOpen(false)}
        title="Reset Semua Data?"
        subtitle="Seluruh saldo pos, transaksi, target reward, dan profil akan kembali kosong"
      >
        <div className="space-y-4">
          <p className="text-[14px] text-[#3F434D] leading-relaxed">
            Pastikan kamu sudah mengekspor cadangan JSON terlebih dahulu jika masih membutuhkan catatan keuangan sebelumnya.
          </p>
          <div className="grid grid-cols-2 gap-2.5">
            <LiquidButton variant="glass-light" size="md" onClick={() => setResetModalOpen(false)}>
              Batal
            </LiquidButton>
            <LiquidButton
              variant="danger"
              size="md"
              onClick={() => {
                onResetAllData();
                setResetModalOpen(false);
                setStatusMessage({ type: 'ok', text: 'Seluruh data berhasil direset ke kondisi awal.' });
              }}
            >
              Ya, Reset
            </LiquidButton>
          </div>
        </div>
      </LiquidModal>
    </div>
  );
};
