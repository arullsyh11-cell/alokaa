import { describe, expect, it } from 'vitest';
import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import App from '../App';

describe('Alokaa PWA full interactive click-through', () => {
  it('verifies curved monochrome Dashboard, income split, expense validation, allocation transfer, reward progress bar + remaining savings + photo input, and settings', async () => {
    const user = userEvent.setup();
    render(<App />);

    // 1. Clean empty state on Dashboard & 3-button bottom navbar
    expect(screen.getByText('Belum ada catatan keuangan')).toBeTruthy();
    const nav = screen.getByRole('navigation', { name: 'Navigasi utama' });
    expect(within(nav).getByRole('button', { name: 'Dashboard' })).toBeTruthy();
    expect(within(nav).getByRole('button', { name: 'Reward' })).toBeTruthy();
    expect(within(nav).getByRole('button', { name: 'Pengaturan' })).toBeTruthy();

    // 2. Pemasukan modal: empty validation + custom dropdown + auto-split submit
    await user.click(screen.getByRole('button', { name: 'Pemasukan' }));
    const incomeDialog = screen.getByRole('dialog', { name: 'Catat Pemasukan' });
    await user.click(within(incomeDialog).getByRole('button', { name: 'Simpan Pemasukan' }));
    expect(within(incomeDialog).getByRole('alert').textContent).toContain('lebih dari Rp 0');

    await user.type(within(incomeDialog).getByLabelText('Nominal Pemasukan'), '5000000');
    await user.type(within(incomeDialog).getByLabelText('Catatan Sumber (Opsional)'), 'Gaji Bulan Ini');
    const catDropdown = within(incomeDialog).getByRole('combobox', { name: 'Kategori Pemasukan' });
    await user.click(catDropdown);
    await user.click(screen.getByRole('option', { name: /Bonus & Insentif/i }));
    await user.click(within(incomeDialog).getByRole('button', { name: 'Simpan Pemasukan' }));

    expect(screen.getByText('Gaji Bulan Ini')).toBeTruthy();
    expect(screen.getByText('5.000.000')).toBeTruthy();

    // 3. Stacked wallet card click cycles pockets & Lihat Total returns to aggregate
    const cardBtn = screen.getByRole('button', { name: /Kartu pos Pegangan Harian/i });
    await user.click(cardBtn);
    expect(screen.getByRole('button', { name: 'Lihat Total' })).toBeTruthy();
    await user.click(screen.getByRole('button', { name: 'Lihat Total' }));

    // 4. Pengeluaran modal: insufficient balance validation + valid submit
    await user.click(screen.getByRole('button', { name: 'Pengeluaran' }));
    const expenseDialog = screen.getByRole('dialog', { name: 'Catat Pengeluaran' });
    await user.type(within(expenseDialog).getByLabelText('Nominal Pengeluaran'), '99999999');
    await user.click(within(expenseDialog).getByRole('button', { name: 'Simpan Pengeluaran' }));
    expect(within(expenseDialog).getByRole('alert').textContent).toContain('tidak cukup');

    const expInput = within(expenseDialog).getByLabelText('Nominal Pengeluaran');
    await user.clear(expInput);
    await user.type(expInput, '150000');
    await user.type(within(expenseDialog).getByLabelText('Keterangan (Opsional)'), 'Makan Siang');
    await user.click(within(expenseDialog).getByRole('button', { name: 'Simpan Pengeluaran' }));
    expect(screen.getByText('Makan Siang')).toBeTruthy();
    expect(screen.getByText('4.850.000')).toBeTruthy();

    // 5. Center Alokasi/Transfer button
    await user.click(screen.getByRole('button', { name: 'Alokasikan atau pindahkan dana antar pos' }));
    const transferDialog = screen.getByRole('dialog', { name: 'Alokasi & Pindah Dana' });
    await user.type(within(transferDialog).getByLabelText('Nominal Dipindahkan'), '250000');
    await user.click(within(transferDialog).getByRole('button', { name: 'Pindahkan Dana' }));

    // 6. Transaction filter custom dropdown + Detail modal + Escape close
    const txFilter = screen.getByRole('combobox', { name: 'Filter jenis transaksi' });
    await user.click(txFilter);
    await user.click(screen.getByRole('option', { name: 'Pengeluaran' }));
    expect(screen.getByText('Makan Siang')).toBeTruthy();
    await user.click(txFilter);
    await user.click(screen.getByRole('option', { name: 'Semua' }));

    await user.click(screen.getByText('Makan Siang'));
    const detailDialog = screen.getByRole('dialog', { name: 'Detail Transaksi' });
    expect(within(detailDialog).getByText('Tercatat di Alokaa')).toBeTruthy();
    await user.keyboard('{Escape}');
    await waitFor(() => {
      expect(screen.queryByRole('dialog', { name: 'Detail Transaksi' })).toBeNull();
    });

    // 7. Bell opens Notifications modal; status capsule opens Monthly Summary modal
    await user.click(screen.getByRole('button', { name: 'Buka notifikasi dan pengingat' }));
    const notifDialog = screen.getByRole('dialog', { name: 'Notifikasi' });
    expect(within(notifDialog).getByText('Dana Reward siap dialokasikan')).toBeTruthy();
    await user.keyboard('{Escape}');
    await waitFor(() => {
      expect(screen.queryByRole('dialog', { name: 'Notifikasi' })).toBeNull();
    });

    await user.click(screen.getByRole('button', { name: 'Lihat ringkasan arus kas bulan ini' }));
    expect(screen.getByRole('dialog', { name: 'Ringkasan Bulan Ini' })).toBeTruthy();
    await user.keyboard('{Escape}');
    await waitFor(() => {
      expect(screen.queryByRole('dialog', { name: 'Ringkasan Bulan Ini' })).toBeNull();
    });

    // 8. Reward tab: empty progress bar -> create target -> verify progress bar, remaining savings, photo input & claim
    await user.click(within(nav).getByRole('button', { name: 'Reward' }));
    await waitFor(() => {
      expect(screen.getByText('Daftar target masih kosong')).toBeTruthy();
    });
    expect(screen.getByRole('progressbar', { name: 'Progres target reward kosong' })).toBeTruthy();

    await user.click(screen.getByRole('button', { name: 'Tambah target reward baru' }));
    const rewardDialog = screen.getByRole('dialog', { name: 'Buat Target Reward' });
    expect(within(rewardDialog).getByLabelText('Unggah foto motivasi target reward')).toBeTruthy();
    await user.type(within(rewardDialog).getByLabelText('Nama Target Reward'), 'Sepatu Lari');
    await user.type(within(rewardDialog).getByLabelText('Nominal Target'), '1000000');
    await user.type(within(rewardDialog).getByLabelText('Dana Awal Sekarang (Opsional)'), '400000');
    await user.click(within(rewardDialog).getByRole('button', { name: 'Simpan Target Reward' }));

    expect(screen.getAllByText('Sepatu Lari').length).toBeGreaterThan(0);
    expect(screen.getByRole('progressbar', { name: 'Progres tabungan Sepatu Lari' })).toBeTruthy();
    expect(screen.getAllByText('40%').length).toBeGreaterThan(0);
    expect(screen.getByText('Sisa Harus Ditabung')).toBeTruthy();
    expect(screen.getAllByText(/Rp 600\.000/).length).toBeGreaterThan(0);
    expect(screen.getByRole('button', { name: /Tambah Foto Motivasi/i })).toBeTruthy();

    // Open Reward detail modal and claim
    await user.click(screen.getByRole('button', { name: 'Detail' }));
    const rwDetail = screen.getByRole('dialog', { name: 'Sepatu Lari' });
    expect(within(rwDetail).getByRole('button', { name: /Unggah Foto Motivasi Reward/i })).toBeTruthy();
    await user.click(within(rwDetail).getByRole('button', { name: /Klaim & Cairkan Reward/i }));

    // Filter Reward dropdown to Sudah Diklaim
    const rwFilter = screen.getByRole('combobox', { name: 'Filter status target reward' });
    await user.click(rwFilter);
    await user.click(screen.getByRole('option', { name: 'Sudah Diklaim' }));
    expect(screen.getAllByText('Sepatu Lari').length).toBeGreaterThan(0);

    // 9. Settings tab: profile save, split preset, custom dropdown, reset data
    await user.click(within(nav).getByRole('button', { name: 'Pengaturan' }));
    await waitFor(() => {
      expect(screen.getByLabelText('Nama Panggilan')).toBeTruthy();
    });
    await user.type(screen.getByLabelText('Nama Panggilan'), 'Arull');
    await user.click(screen.getByRole('button', { name: 'Simpan Profil' }));
    expect(screen.getByText('AR')).toBeTruthy();

    await user.click(screen.getByRole('button', { name: '50 / 30 / 20' }));
    await user.click(screen.getByRole('button', { name: 'Simpan Pembagian Default' }));

    const fmtDropdown = screen.getByRole('combobox', { name: 'Format Nominal' });
    await user.click(fmtDropdown);
    await user.click(screen.getByRole('option', { name: /Ringkas/i }));

    await user.click(screen.getByRole('button', { name: 'Reset Semua Data' }));
    const resetDialog = screen.getByRole('dialog', { name: 'Reset Semua Data?' });
    await user.click(within(resetDialog).getByRole('button', { name: 'Ya, Reset' }));
    expect(screen.getByText(/berhasil direset/i)).toBeTruthy();
  });
});
