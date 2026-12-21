export const DEPOSIT_AMOUNT_GBP = 200;
export const BALANCE_DUE_DAYS = 90;

export type PaymentFlow = 'deposit' | 'full_payment';

// Compare calendar dates, not fractional days remaining until midnight.
export function getPaymentFlow(startDate: string | null | undefined, now = new Date()): PaymentFlow {
  if (!startDate || !/^\d{4}-\d{2}-\d{2}$/.test(startDate)) return 'full_payment';
  const arrival = new Date(`${startDate}T00:00:00Z`);
  if (!Number.isFinite(arrival.getTime()) || arrival.toISOString().slice(0, 10) !== startDate) {
    return 'full_payment';
  }
  const today = Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate());
  const daysUntilArrival = (arrival.getTime() - today) / 86_400_000;
  return daysUntilArrival > BALANCE_DUE_DAYS ? 'deposit' : 'full_payment';
}

export function getPaymentSummary(startDate: string, now = new Date()): string {
  return getPaymentFlow(startDate, now) === 'deposit'
    ? `£${DEPOSIT_AMOUNT_GBP} deposit per person`
    : `Full payment on booking (within ${BALANCE_DUE_DAYS} days)`;
}
