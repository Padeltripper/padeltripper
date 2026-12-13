export type Report = {
  name: string;
  code: string;
  kind: string;
  rate: number;
  referrals: number;
  confirmed: number;
  pending: number;
  upcoming: number;
  earned: number;
  paid: number;
  balance: number;
  payments: { amount: number; date: string }[];
};
export const money = (n: number) =>
  n.toLocaleString('en-GB', { style: 'currency', currency: 'GBP' });
export function PartnerReport({ data: d }: { data: Report }) {
  return (
    <>
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
        {Object.entries({
          Referrals: d.referrals,
          Confirmed: d.confirmed,
          'Completed holidays': money(d.earned),
          'Payments received': money(d.paid),
          [d.balance < 0 ? 'Overpaid' : 'Outstanding']: money(
            Math.abs(d.balance),
          ),
        }).map(([label, value]) => (
          <div key={label} className="rounded-2xl bg-white p-5 shadow-sm">
            <p className="text-sm text-neutral-600">{label}</p>
            <strong className="text-2xl font-serif break-words">{value}</strong>
          </div>
        ))}
      </div>
      <p className="rounded-xl bg-white p-4">
        Awaiting holiday completion <strong>{money(d.upcoming)}</strong>. This excludes supplements.
        Commission becomes payable after the end date once staff mark the holiday completed.
      </p>
      {d.pending > 0 && (
        <p>
          {d.pending} confirmed booking(s) awaiting commission review. These
          amounts are excluded from earnings.
        </p>
      )}
      <section className="rounded-2xl bg-white p-6">
        <h2 className="font-serif font-bold text-xl">Payment history</h2>
        {!d.payments.length && (
          <p className="mt-3 text-neutral-600">No payments recorded yet.</p>
        )}
        {d.payments.map((p, i) => (
          <div
            key={i}
            className="flex justify-between border-t border-neutral-200 mt-3 pt-3"
          >
            <span>{new Date(p.date).toLocaleDateString('en-GB')}</span>
            <strong>{money(p.amount)}</strong>
          </div>
        ))}
      </section>
    </>
  );
}
