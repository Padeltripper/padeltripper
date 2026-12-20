# Partner portal

Use [the current staging guide](iphone-staging.md) for the existing pilot. The incremental commission-v2 migration has been applied to padel-relay-staging. Do not rerun it. Never apply the old bootstrap to an existing project.

For a separate empty disposable project only, Node 24 can generate the complete schema with `node scripts/staging.mjs > setup.sql`. This includes the dashboard, original migration and commission upgrade. Compare docs/staging-checks.sql results with the actual schema before any rollout. Review RLS, views, callable routines, grants and sequences. The staging fixture does not establish production compatibility.

## Pages dependency risk

The local Pages adapter 1.13.16 packaged Next 15.5.29 successfully. It is deprecated and its Next peer range requires the existing override. The lockfile audit on 2026-12-13 reported zero production findings and 28 full-tree findings (1 critical, 10 high, 15 moderate, 2 low). The critical tar 6.2.1 finding GHSA-23hp-3jrh-7fpw concerns archive parsing through Vercel and @vercel/fun. The adapter also depends on cookie 0.5.0 (invalid cookie attributes) and esbuild 0.15.18 (development server exposure). Use isolated trusted builds, no untrusted archives or public development servers, and no production credentials in PR builds. Recheck npm audit and test any dependency overrides against Pages packaging and staging. These findings do not establish an exploitable production route or prove that leaving Pages is required. The unsupported adapter remains a maintenance risk.

## Local checks

Use a clean checkout and local test settings only. The mock server is a fixture with no authentication. Run the following in a shell with Chromium at /usr/bin/chromium.

```sh
npm ci
npm run lint
npm audit --omit=dev
node tests/booking.mjs
node tests/check-preview.mjs
npm install --prefix tests --no-save --package-lock=false @electric-sql/pglite@0.6.3 playwright-core@1.66.0
node tests/partner-portal.mjs
node tests/staging.mjs
export RESEND_API_KEY=PT_STAGING_NO_MAIL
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
