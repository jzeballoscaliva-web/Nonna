import { ExpiryInfo, ExpiryStatus } from '../types';

export function getTodayDateString(): string {
  // Use today's calendar date
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function getDateAfterDays(days: number): string {
  const now = new Date();
  now.setDate(now.getDate() + days);
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function getExpiryInfo(expiryDateStr: string): ExpiryInfo {
  // Normalize both dates to midnight
  const [ey, em, ed] = expiryDateStr.split('-').map(Number);
  const expiryDate = new Date(ey, em - 1, ed, 0, 0, 0);

  const now = new Date();
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 0, 0, 0);

  const diffTime = expiryDate.getTime() - today.getTime();
  const daysRemaining = Math.round(diffTime / (1000 * 60 * 60 * 24));

  let status: ExpiryStatus = 'fresh';
  let label = '';
  let colorHex = '#22C55E'; // green
  let textColor = 'text-emerald-700';
  let badgeBg = 'bg-emerald-50';
  let auraClass = 'shadow-[0_0_14px_rgba(34,197,94,0.65)] ring-2 ring-emerald-400';

  if (daysRemaining <= 0) {
    status = 'danger';
    colorHex = '#EF4444'; // red
    textColor = 'text-rose-700';
    badgeBg = 'bg-rose-50';
    auraClass = 'aura-red-pulse ring-2 ring-rose-500';
    if (daysRemaining === 0) {
      label = 'Vence hoy';
    } else if (daysRemaining === -1) {
      label = 'Venció ayer';
    } else {
      label = `Vencido (${Math.abs(daysRemaining)}d)`;
    }
  } else if (daysRemaining <= 3) {
    status = 'warning';
    colorHex = '#F59E0B'; // yellow/amber
    textColor = 'text-amber-800';
    badgeBg = 'bg-amber-50';
    auraClass = 'shadow-[0_0_16px_rgba(245,158,11,0.65)] ring-2 ring-amber-400';
    label = daysRemaining === 1 ? 'Vence mañana' : `Vence en ${daysRemaining} días`;
  } else {
    status = 'fresh';
    colorHex = '#10B981';
    textColor = 'text-emerald-700';
    badgeBg = 'bg-emerald-50';
    auraClass = 'shadow-[0_0_12px_rgba(16,185,129,0.55)] ring-2 ring-emerald-400/80';
    label = `Fresco (${daysRemaining} días)`;
  }

  return {
    status,
    daysRemaining,
    label,
    colorHex,
    textColor,
    badgeBg,
    auraClass,
  };
}

export function formatPesos(amount: number): string {
  return new Intl.NumberFormat('es-AR', {
    style: 'currency',
    currency: 'ARS',
    maximumFractionDigits: 0,
  }).format(amount);
}
