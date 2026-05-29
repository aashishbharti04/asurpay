/** Formatting helpers for currency and dates. */

let currencySymbol = '₹';

/** Set the currency symbol used by {@link formatCurrency} (from /api/config). */
export function setCurrencySymbol(symbol: string): void {
  currencySymbol = symbol || '₹';
}

export function formatCurrency(amount: number): string {
  const formatted = new Intl.NumberFormat('en-IN', {
    maximumFractionDigits: 0,
  }).format(Math.abs(amount));
  return `${amount < 0 ? '-' : ''}${currencySymbol}${formatted}`;
}

export function formatDate(iso: string): string {
  const date = new Date(iso);
  return new Intl.DateTimeFormat('en-IN', {
    dateStyle: 'medium',
    timeStyle: 'short',
  }).format(date);
}

export function formatRelativeTime(iso: string): string {
  const date = new Date(iso).getTime();
  const diffSeconds = Math.round((date - Date.now()) / 1000);
  const divisions: [number, Intl.RelativeTimeFormatUnit][] = [
    [60, 'seconds'],
    [60, 'minutes'],
    [24, 'hours'],
    [7, 'days'],
    [4.34524, 'weeks'],
    [12, 'months'],
    [Number.POSITIVE_INFINITY, 'years'],
  ];

  const rtf = new Intl.RelativeTimeFormat('en', { numeric: 'auto' });
  let duration = diffSeconds;
  for (const [amount, unit] of divisions) {
    if (Math.abs(duration) < amount) {
      return rtf.format(Math.round(duration), unit);
    }
    duration /= amount;
  }
  return formatDate(iso);
}
