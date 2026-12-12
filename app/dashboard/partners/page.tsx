'use client';
import { useState, useEffect, FormEvent } from 'react';
import { PartnerReport, Report } from '@/src/components/PartnerReport';
type Partner = Pick<Report, 'name' | 'code' | 'kind' | 'rate'> & {
  user_id: string | null;
};
type Booking = {
  id: number;
  status: string;
  is_test: boolean;
  commission_base: number | null;
  locked_kind: string | null;
  locked_rate: number | null;
};
type View = { partners: Partner[]; bookings?: Booking[]; summary?: Report };
const endpoint = '/api/dashboard/partners';
const card = 'bg-white rounded-2xl p-5 flex flex-wrap items-end gap-4';
export default function Partners() {
  const [view, set] = useState<View>({ partners: [] });
  const [code, select] = useState('PADELRELAY');
  const [busy, wait] = useState(true);
  const [msg, notify] = useState('');
  async function refresh(next: string, body?: object) {
    wait(true);
    notify('');
    try {
      if (body) {
        const res = await fetch(endpoint, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(body),
        });
        if (!res.ok) {
          notify(
            'Save failed. Check access, values and duplicate codes or payment references.',
          );
          return;
        }
        notify('Saved.');
      }
      const res = await fetch(endpoint + '?code=' + encodeURIComponent(next), {
        cache: 'no-store',
      });
      if (!res.ok) throw Error();
      set(await res.json());
      select(next);
    } catch {
      notify('Unable to refresh. Reload and verify records before retrying.');
    } finally {
      wait(false);
    }
  }
  useEffect(() => {
    void refresh('PADELRELAY');
  }, []);
  const partner = view.partners.find((p) => p.code === code);
  function submit(e: FormEvent<HTMLFormElement>, action: string, id?: number) {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    const target = String(form.get('code') || code)
      .trim()
      .toUpperCase();
    if (
      action === 'payment' &&
      !window.confirm(
        'Record £' + form.get('amount') + ' already paid to ' + code + '?',
      )
    )
      return;
    void refresh(target, {
      ...Object.fromEntries(form),
      code: target,
      action,
      id,
      test: form.has('test'),
    });
  }
  return (
    <main className="min-h-screen bg-brand-light py-12 px-4">
      <div className="max-w-6xl mx-auto">
        <a href="/dashboard" className="underline">
          ← Dashboard
        </a>
        <h1 className="font-serif font-black uppercase text-3xl mt-6">
          Partner commissions
        </h1>
        <p role="status" className="sticky top-0 bg-brand-light py-3 font-bold">
          {busy ? 'Loading…' : msg}
        </p>
        <fieldset
          disabled={busy}
          className="min-w-0 space-y-5 [&_input]:border [&_input]:rounded-lg [&_input]:p-2 [&_input]:block [&_input]:max-w-full [&_label]:max-w-full [&_button]:bg-brand-red [&_button]:text-white [&_button]:rounded-full [&_button]:px-5 [&_button]:py-3 [&_select]:p-3 [&_select]:bg-white [&_select]:rounded-lg"
        >
          <form className={card} onSubmit={(e) => submit(e, 'create')}>
            <label>
              Name
              <input name="name" required maxLength={100} />
            </label>
            <label>
              Referral code
              <input name="code" pattern="[a-zA-Z0-9_\-]{3,32}" required />
            </label>
            <button>Create partner</button>
          </form>
          <select
            className="max-w-full"
            aria-label="Partner"
            value={code}
            onChange={(e) => refresh(e.target.value)}
          >
            {view.partners.map((p) => (
              <option key={p.code} value={p.code}>
                {p.name} · {p.code}
              </option>
            ))}
          </select>
          {partner && (
            <div key={code} className="space-y-5">
              <form className={card} onSubmit={(e) => submit(e, 'terms')}>
                <label>
                  Supabase Auth user UUID (clear to revoke)
                  <input
                    name="user_id"
                    defaultValue={partner.user_id || ''}
                    className="w-96"
                  />
                </label>
                <select
                  aria-label="Commission type"
                  name="kind"
                  defaultValue={partner.kind}
                >
                  <option value="percent">Percentage</option>
                  <option value="fixed">Fixed GBP per booking</option>
                </select>
                <label>
                  Rate
                  <input
                    type="number"
                    step=".01"
                    min="0"
                    required
                    name="rate"
                    defaultValue={partner.rate}
                  />
                </label>
                <button>Save terms</button>
                <p>
                  Rates lock on confirmation. Save a booking to apply terms if
                  its rate is pending.
                </p>
              </form>
              {view.summary && <PartnerReport data={view.summary} />}
              <form className={card} onSubmit={(e) => submit(e, 'payment')}>
                <label>
                  Paid GBP
                  <input
                    name="amount"
                    type="number"
                    step=".01"
                    min=".01"
                    required
                  />
                </label>
                <label>
                  Unique transaction reference
                  <input name="reference" maxLength={80} required />
                </label>
                <button>Record payment</button>
                <p>Manual record only. No funds will be sent.</p>
              </form>
              <h2 className="font-serif font-bold text-xl">
                Referred bookings
              </h2>
              {view.bookings?.map((b) => (
                <form
                  key={b.id}
                  className={card}
                  onSubmit={(e) => submit(e, 'booking', b.id)}
                >
                  <strong>
                    #{b.id} · {b.status}
                  </strong>
                  <span>
                    {b.locked_kind
                      ? b.locked_rate +
                        (b.locked_kind === 'fixed' ? ' GBP' : '%')
                      : 'Rate pending'}
                  </span>
                  <label>
                    Commissionable GBP
                    <input
                      name="base"
                      type="number"
                      step=".01"
                      min="0"
                      defaultValue={b.commission_base ?? ''}
                    />
                  </label>
                  <label>
                    Test enquiry
                    <input
                      name="test"
                      type="checkbox"
                      defaultChecked={b.is_test}
                    />
                  </label>
                  <button>Save booking</button>
                </form>
              ))}
            </div>
          )}
        </fieldset>
      </div>
    </main>
  );
}
