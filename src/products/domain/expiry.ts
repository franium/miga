/** A local calendar day formatted as YYYY-MM-DD. */
export type LocalDate = string;

export type ExpiryStatus = 'fine' | 'soon' | 'expired';

export type Expiry = {
  expiresOn: LocalDate;
  daysLeft: number;
  status: ExpiryStatus;
};

const MS_PER_DAY = 24 * 60 * 60 * 1000;
const SOON_RATIO = 0.15;
const SOON_MIN_DAYS = 2;
const SOON_MAX_DAYS = 7;

/** Calendar days are computed in UTC so DST changes never shift a day. */
function toUtcMs(date: LocalDate): number {
  const [year, month, day] = date.split('-').map(Number);
  return Date.UTC(year, month - 1, day);
}

function fromUtcMs(ms: number): LocalDate {
  return new Date(ms).toISOString().slice(0, 10);
}

export function toLocalDate(date: Date): LocalDate {
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${date.getFullYear()}-${month}-${day}`;
}

export function today(): LocalDate {
  return toLocalDate(new Date());
}

export function addDays(date: LocalDate, days: number): LocalDate {
  return fromUtcMs(toUtcMs(date) + days * MS_PER_DAY);
}

export function daysBetween(from: LocalDate, to: LocalDate): number {
  return Math.round((toUtcMs(to) - toUtcMs(from)) / MS_PER_DAY);
}

/** Warn about 15% of the shelf life ahead, never less than 2 nor more than 7 days. */
export function soonThresholdDays(shelfLifeDays: number): number {
  const proportional = Math.ceil(shelfLifeDays * SOON_RATIO);
  return Math.min(SOON_MAX_DAYS, Math.max(SOON_MIN_DAYS, proportional));
}

export function getExpiry(
  product: { openedOn: LocalDate; shelfLifeDays: number },
  on: LocalDate,
): Expiry {
  const expiresOn = addDays(product.openedOn, product.shelfLifeDays);
  const daysLeft = daysBetween(on, expiresOn);

  if (daysLeft < 0) return { expiresOn, daysLeft, status: 'expired' };
  if (daysLeft <= soonThresholdDays(product.shelfLifeDays)) return { expiresOn, daysLeft, status: 'soon' };
  return { expiresOn, daysLeft, status: 'fine' };
}
