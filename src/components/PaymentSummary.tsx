'use client';

import { useEffect, useState } from 'react';
import { BALANCE_DUE_DAYS, DEPOSIT_AMOUNT_GBP, getPaymentSummary } from '../lib/paymentTerms';

export default function PaymentSummary({ startDate }: { startDate: string }) {
  const [now, setNow] = useState<Date | null>(null);
  useEffect(() => {
    const refresh = () => setNow(new Date());
    refresh();
    const timer = window.setInterval(refresh, 60_000);
    return () => window.clearInterval(timer);
  }, []);

  return <>{now ? getPaymentSummary(startDate, now) : `£${DEPOSIT_AMOUNT_GBP} deposit per person when booked more than ${BALANCE_DUE_DAYS} days before arrival`}</>;
}
