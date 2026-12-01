import type { Expiry, LocalDate } from '../domain/expiry';

const MONTHS = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic'];

export function formatShortDate(date: LocalDate): string {
  const [, month, day] = date.split('-').map(Number);
  return `${day} ${MONTHS[month - 1]}`;
}

export function formatDays(days: number): string {
  return days === 1 ? '1 día' : `${days} días`;
}

export function formatExpiry({ daysLeft }: Expiry): string {
  if (daysLeft === -1) return 'Venció ayer';
  if (daysLeft < 0) return `Venció hace ${formatDays(-daysLeft)}`;
  if (daysLeft === 0) return 'Vence hoy';
  if (daysLeft === 1) return 'Vence mañana';
  return `Quedan ${formatDays(daysLeft)}`;
}
