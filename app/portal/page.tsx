'use client';
import { useEffect, useState } from 'react';
import { PartnerReport, Report, money } from '@/src/components/PartnerReport';

export default function Portal() {
  const [data, set] = useState<Report | null>(null);
  const [message, notify] = useState('');
  const [busy, wait] = useState(true);
  async function load(body?: object) {
    wait(true);
    notify('');
    try {
      const res = await fetch(
        '/api/portal',
        body
          ? {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify(body),
            }
          : { cache: 'no-store' },
      );
      if (!res.ok && (body || res.status !== 401)) throw Error();
      set(await res.json());
    } catch {
      set(null);
      notify(
        'Unable to access the portal. Check your login or contact Padel Tripper.',
      );
    } finally {
      wait(false);
    }
  }
  useEffect(() => {
    void load();
    // An iPhone can restore an old report from the back/forward cache.
    const hide = () => set(null);
    const restore = (event: PageTransitionEvent) => {
      if (event.persisted) void load();
    };
    window.addEventListener('pagehide', hide);
    window.addEventListener('pageshow', restore);
    return () => {
      window.removeEventListener('pagehide', hide);
      window.removeEventListener('pageshow', restore);
    };
  }, []);
  const link = data
    ? window.location.origin + '/events?ref=' + data.code + '#booking'
    : '';
  return (
    <main className="bg-brand-light min-h-screen px-5 pt-32 pb-20">
      <div className="max-w-6xl mx-auto space-y-6">
        <div className="flex flex-wrap gap-4 justify-between items-center">
          <div>
            <p className="text-brand-red uppercase tracking-widest font-bold text-xs">
              Partner portal
            </p>
            <h1 className="text-4xl font-black font-serif uppercase mt-2 break-words">
              {data?.name || 'Sign in'}
            </h1>
          </div>
          {data && (
            <button
              disabled={busy}
              className="underline"
              onClick={() => load({ logout: true })}
            >
              Sign out
            </button>
          )}
        </div>
        <p role="status">{busy ? 'Please wait…' : message}</p>
        {data ? (
          <>
            <section className="bg-brand-dark rounded-2xl text-white p-6 space-y-4">
              <h2 className="font-serif font-bold text-xl">
                Your booking link
              </h2>
              <p>
                Code <strong className="break-all">{data.code}</strong> ·{' '}
                {data.rate
                  ? data.kind === 'fixed'
                    ? money(data.rate) + ' per confirmed booking'
                    : data.rate + '% commission'
                  : 'Rate pending'}
              </p>
              <div className="flex flex-wrap gap-3">
                <input
                  aria-label="Referral link"
                  readOnly
                  value={link}
                  onFocus={(e) => e.target.select()}
                  className="rounded-xl bg-white/10 min-w-0 w-full sm:flex-1 p-3"
                />
                <button
                  className="rounded-full bg-brand-red font-bold px-6 py-3"
                  onClick={async () => {
                    try {
                      await navigator.clipboard.writeText(link);
                      notify('Link copied');
                    } catch {
                      notify('Select the link and copy it manually.');
                    }
                  }}
                >
                  Copy link
                </button>
              </div>
            </section>
            <PartnerReport data={data} />
          </>
        ) : (
          !busy && (
            <form
              className="bg-white rounded-2xl p-6 grid gap-5 max-w-md"
              onSubmit={(e) => {
                e.preventDefault();
                void load(Object.fromEntries(new FormData(e.currentTarget)));
              }}
            >
              <label>
                Email
                <input
                  className="block border p-3 rounded-xl w-full"
                  name="email"
                  type="email"
                  autoComplete="username"
                  required
                />
              </label>
              <label>
                Password
                <input
                  className="block border p-3 rounded-xl w-full"
                  name="password"
                  type="password"
                  autoComplete="current-password"
                  required
                />
              </label>
              <button className="rounded-full py-3 font-bold bg-brand-red text-white">
                Sign in
              </button>
            </form>
          )
        )}
      </div>
    </main>
  );
}
