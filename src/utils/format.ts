export function formatRupiah(amount: number, mode: 'full' | 'compact' = 'full'): string {
  const safe = Number.isFinite(amount) ? Math.round(amount) : 0;
  const abs = Math.abs(safe);
  const sign = safe < 0 ? '-' : '';

  if (mode === 'compact') {
    if (abs >= 1_000_000_000) {
      const val = (abs / 1_000_000_000).toFixed(1).replace('.', ',').replace(',0', '');
      return `${sign}Rp ${val} M`;
    }
    if (abs >= 1_000_000) {
      const val = (abs / 1_000_000).toFixed(1).replace('.', ',').replace(',0', '');
      return `${sign}Rp ${val} jt`;
    }
    if (abs >= 100_000) {
      const val = Math.round(abs / 1_000);
      return `${sign}Rp ${val} rb`;
    }
  }

  return `${sign}Rp ${abs.toLocaleString('id-ID')}`;
}

export function formatHeroBalanceParts(
  amount: number,
  mode: 'full' | 'compact' = 'full'
): { prefix: string; main: string; muted: string } {
  const safe = Number.isFinite(amount) ? Math.round(amount) : 0;
  const sign = safe < 0 ? '-' : '';
  const abs = Math.abs(safe);

  if (mode === 'compact' && abs >= 1_000_000) {
    const formatted = formatRupiah(safe, 'compact');
    const withoutRp = formatted.replace(/^-?Rp\s*/, '');
    const parts = withoutRp.split(' ');
    return {
      prefix: `${sign}Rp`,
      main: parts[0] || '0',
      muted: parts[1] ? ` ${parts[1]}` : '',
    };
  }

  const formattedNumber = abs.toLocaleString('id-ID');
  return {
    prefix: `${sign}Rp`,
    main: formattedNumber,
    muted: ',00',
  };
}

export function formatPercent(value: number): string {
  const clamped = Math.max(0, Math.min(100, Number.isFinite(value) ? value : 0));
  const rounded = Math.round(clamped * 10) / 10;
  return `${rounded.toString().replace('.', ',')}%`;
}

export function formatRelativeDate(isoDate: string): string {
  const date = new Date(isoDate);
  if (Number.isNaN(date.getTime())) return '';

  const now = new Date();
  const isToday =
    date.getDate() === now.getDate() &&
    date.getMonth() === now.getMonth() &&
    date.getFullYear() === now.getFullYear();

  const yesterday = new Date(now);
  yesterday.setDate(now.getDate() - 1);
  const isYesterday =
    date.getDate() === yesterday.getDate() &&
    date.getMonth() === yesterday.getMonth() &&
    date.getFullYear() === yesterday.getFullYear();

  const time = date.toLocaleTimeString('id-ID', {
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  });

  if (isToday) return `Hari ini, ${time}`;
  if (isYesterday) return `Kemarin, ${time}`;

  const shortDate = date.toLocaleDateString('id-ID', {
    day: 'numeric',
    month: 'short',
  });
  return `${shortDate}, ${time}`;
}

export function formatFullDateTime(isoDate: string): string {
  const date = new Date(isoDate);
  if (Number.isNaN(date.getTime())) return '';
  const datePart = date.toLocaleDateString('id-ID', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });
  const timePart = date.toLocaleTimeString('id-ID', {
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  });
  return `${datePart} · ${timePart}`;
}

export function parseCurrencyInput(raw: string): number {
  const digits = raw.replace(/[^\d]/g, '');
  if (!digits) return 0;
  const parsed = Number.parseInt(digits, 10);
  return Number.isFinite(parsed) ? parsed : 0;
}

export function formatCurrencyInput(raw: string): string {
  const digits = raw.replace(/[^\d]/g, '');
  if (!digits) return '';
  const num = Number.parseInt(digits, 10);
  if (!Number.isFinite(num)) return '';
  return num.toLocaleString('id-ID');
}

export function getInitials(name: string): string {
  const trimmed = name.trim();
  if (!trimmed) return 'A';
  const words = trimmed.split(/\s+/).filter(Boolean);
  if (words.length === 1) return words[0].slice(0, 2).toUpperCase();
  return `${words[0][0]}${words[1][0]}`.toUpperCase();
}
