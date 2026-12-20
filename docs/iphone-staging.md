# Padel Relay preview on iPhone

Use Safari’s page menu → Request Desktop Website if controls are missing. Use landscape for SQL Editor. Do not repeat the original setup, recreate accounts or run the empty-project script. The existing project has the completed-holiday migration installed and verified.

## Preview preparation

1. Open https://supabase.com/dashboard/project/uhdeqzcqrkcxlvvqfdye and verify padel-relay-staging. In Authentication → Users check that ptadmin@example.com and padelrelay@example.com remain confirmed. The staff UID below is the administrator only. Padel Relay already has its separate partner link.
2. Under Authentication → Sign In / Providers disable public signup if unused, keep email/password enabled and enable leaked-password protection if available on your plan. Supabase flagged this as disabled. Use unique passwords. Do not trigger invites, resets or live SMTP tests. Auth mail is separate from application mail.
3. Under Project Settings → API Keys → Legacy API Keys locate the staging anon and service_role JWTs. Copy directly into Cloudflare. Do not paste either key into chat, GitHub, screenshots, public variables meant for other purposes or this guide. If legacy keys are disabled, stop. The preview check expects this JWT format. Do not re-enable legacy keys on production.
4. Go to https://dash.cloudflare.com → Workers & Pages. Use only a separate isolated Pages staging project or an existing isolated preview environment. Do not edit the live project's shared build command. Do not connect Git or create a deployment now. If creating a project requires deployment, stop here. Never expose the staging secret to other preview branches, forks or unreviewed code.
5. Under Settings → Variables and Secrets select Preview. Set these values for the build and Pages Functions. If saving triggers a build, wait for approval.

NEXT_PUBLIC_SUPABASE_URL = https://uhdeqzcqrkcxlvvqfdye.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY = staging anon JWT
SUPABASE_SERVICE_ROLE_KEY = staging service_role JWT (encrypted secret, server only)
PT_ADMIN_USER_IDS = c81cb56a-1c8e-4cd9-8810-6b5288da3c8d
RESEND_API_KEY = PT_STAGING_NO_MAIL
NODE_VERSION = 24

Use plain text for the public URL and public anon key. Keep PT_ADMIN_USER_IDS and RESEND_API_KEY server-side. The last mail value is literal text. Never supply a real mail key. No sender, recipient, PTS or payment credentials are needed. Do not inherit any production variables. The staging URL also forces mail suppression independently. All booking, partner and tailored email sends including CC and backups are suppressed. Email-only legacy requests are unavailable.

## After verifying the Access policy and environment

1. Confirm Cloudflare Access protects all preview aliases before triggering a deployment. Restrict the allow policy to approved testers. Use an isolated staging project if preview variables are shared with untrusted builds.
2. Use the existing dev/partner-portal branch. The skip-prefixed commit intentionally does not trigger an automatic deployment. No patch or SQL commands are needed.

3. For an isolated Pages project use repository root, trusted dev/partner-portal branch, existing Pages compatibility settings including nodejs_compat, and the following preview build command and output directory. Do not change production settings.

node scripts/check-preview.mjs && npx --no-install @cloudflare/next-on-pages
.vercel/output/static

The check validates the staging URL, staff UID, disabled mail and legacy JWT project, role and expiry. The check also makes read-only staging requests to verify both keys, pilot identity and anonymous isolation. Keep secrets in Cloudflare. Do not bypass a failed check. Protect the preview with Cloudflare Access for invited testers only, including alternate preview URLs. Avoid caching /api/*, /dashboard* and /portal*. Restrict login and public form rates. Verify the preview in a separate private tab before sharing. Only use synthetic data.
4. Open /dashboard/login as ptadmin@example.com. Visit /dashboard/partners and verify PADELRELAY, Percentage, 10. Leave its linked UID intact. Save terms. In a separate Safari Private session sign into /portal as padelrelay@example.com. Reject optional cookies. Check the partner cannot open /dashboard or /api/dashboard/overview without a staff session.
5. Copy the partner link. Verify the hostname is the protected preview and the path is /events?ref=PADELRELAY#booking. Book two people for a £745 holiday with private rooms. Use synthetic details. In staff dashboard mark the booking confirmed. Expect £1,490 base, £149 awaiting completion, £0 payable. Leave Test enquiry unchecked for this synthetic staging calculation. That flag excludes the row.
6. All five seeded holidays are in the future as of December 2026. A future date stays blocked even if marked completed. To exercise payment after approval, use a separate synthetic past holiday and booking, or temporarily edit one unused staging holiday's dates to last week, noting its original values. Mark the event COMPLETED in Events and save. This affects every booking on that event. Reload the report. Expect £149 earned. Record a simulated £49 manual transfer with a unique reference. Expect £100 outstanding. Verify duplicate and excess amounts are refused. Never send money. Restore edited dates after testing and reconcile test records before further use.
7. Only PAID or CONFIRMED referrals count. Percentage rates and per-person base prices lock at confirmation. Event or party changes recalculate the base. Missing prices or rates require staff review and saving the booking after correction. Supplements and free text never enter the calculation. Fixed rates are per booking. Completion requires an explicit COMPLETED holiday status and a past end date in Europe/Madrid. Cancellation may show an overpayment after recording a transfer. PTS, refunds, customer payments and commission transfers remain manual.

## Preview build request

2026-12-15: Approved preview-only build to validate the configured staging environment. Do not merge into production.

Preview branch inclusion confirmed in Cloudflare before retrying the build.
