# Partner portal review

No automatic rollout. The SQL is a one-time migration for review. Do not execute it against production without approval.

## Staging checklist

1. Compare a disposable copy of the actual Supabase schema with dashboard-v1.sql and partner-portal.sql. Check column types, grants (including column grants), RLS policies, exposed views, security-definer functions, storage and custom roles for other paths to customer data. The repository has no full schema or live permissions dump. Verify public event reads and server-side form submissions after revocation. Test with real anon, authenticated and service roles on staging.
2. Set server-only PT_ADMIN_USER_IDS to a comma-separated list of verified Supabase Auth UUIDs for PT staff. Missing configuration denies all dashboard access. Configure SUPABASE_SERVICE_ROLE_KEY server-side and the existing NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY. Use HTTPS with the external origin preserved. Disable open signup if unused, configure Auth rate limits and restrict login traffic at the edge.
3. After staging review, apply partner-portal.sql to the disposable database. Review historical codes and mark test enquiries before linking any login. The migration normalizes existing codes. It does not infer a rate or convert free-text notes into referrals.
4. Sign in as staff at /dashboard/partners. Set Padel Relay's agreed rate, review historical bookings and save any pending confirmed rows to lock their terms. Enter the actual commissionable GBP value per booking for percentages. Invite a dedicated, verified Supabase Auth user through Supabase, complete password setup and link their UUID. Each partner has one distinct login. Clear the UUID to revoke reporting access. Never share staff accounts.
5. Check /portal and /events?ref=PADELRELAY#booking. Confirm the correct public hostname before sharing links. Test cancellation, payment, cross-account isolation and role revocation. Verify the Cloudflare adapter in staging before release. Its peer range predates the Next security patch and is overridden. The development toolchain still has npm advisories.

## Accounting

The dashboard treats PAID and CONFIRMED as confirmed. Current status controls eligibility. Cancellation or a test flag removes a row from counts and commission. Mark test enquiries explicitly using the checkbox. Status text containing TEST is also excluded. Fixed commission is per booking. A positive rate locks when first confirmed or subsequently saved if pending. Percentage earnings round to pennies per booking. Zero rate means pending. Missing bases are pending. Transaction references must be unique. Payment history shows recording dates. Negative balances are overpayments. PTS and commission transfers remain manual. The admin list uses Supabase's configured row limit, while totals cover all matching rows.

## Local checks

Use a clean checkout and local test settings only. The mock server is a fixture with no authentication. Run the following in a shell with Chromium at /usr/bin/chromium.

```sh
npm ci
npm run lint
npm audit --omit=dev
npm install --no-save --package-lock=false @electric-sql/pglite@0.6.3 playwright-core@1.66.0
node tests/partner-portal.mjs
export NEXT_PUBLIC_SUPABASE_URL=http://127.0.0.1:4141 NEXT_PUBLIC_SUPABASE_ANON_KEY=mock
export PT_ADMIN_USER_IDS=admin SUPABASE_SERVICE_ROLE_KEY=server
npm run build
node tests/mock.mjs &
mock=$!
./node_modules/.bin/next start -H 127.0.0.1 -p 3111 &
app=$!
trap 'kill "$mock" "$app"' EXIT
sleep 3
node tests/mobile.mjs
```
