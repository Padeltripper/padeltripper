# Production partner portal release (proposed)

Do not run the migration, set live environment variables, create real partner accounts or deploy the site without separate explicit approval. The existing protected preview remains the pilot.

## Pre-release checks

- Confirm the database schema and grants immediately before rollout. This SQL is for an existing booking database without the partner tables; do not apply the old bootstrap or the incremental staging script to production.
- Verify there are no unreconciled referrals, existing portal objects or column-level grants. The proposed migration fails closed on unexpected existing referrals, objects or remaining sensitive grants.
- Verify the production booking, events, consent and enquiry handlers use the server-only service role, and confirm any outside integrations with the site maintainer before removing direct authenticated access. The public events read path must continue to work.
- Confirm the staff accounts with the owner and set the approved production staff UUID allowlist as a server-only Cloudflare variable before release. Never copy staging staff IDs or staging keys to production. Keep the partner user unlinked until the new permissions are verified.
- Confirm Auth signup and password settings, login rate limits, email delivery, a current restorable database backup and a recovery plan. Do not copy real customer data into the pilot.
- Review historical booking statuses and pricing; no historical rows are rewritten by this migration. Price text such as `£745` and `£745.00` is supported without altering stored prices. Unrecognised or ambiguous prices are left pending review.
- Complete the two-account browser isolation test in the protected preview and verify mobile referral prefill and submission using synthetic data. Reject optional cookies during preview testing; production measurement is disabled on preview hostnames by code.
- Record the current production deployment and verify the release branch includes the latest production changes. Do not merge the draft pull request until release approval.

## Sequence after approval

1. Confirm backup/restore point and a quiet release window. Verify preflight conditions again; stop if anything changed.
2. Apply `docs/production-portal.sql` as one transaction through the approved migration path. It briefly locks booking writes, uses a lock timeout, and fails atomically on incompatible schema or grants. Verify service access, RLS, direct-role denials, public event reads and the Supabase security checks. Do not bypass a failing assertion.
3. Confirm the existing public booking and enquiry flows and staff workflow remain functional. Watch for database errors or email-only fallbacks. Do not submit a real booking or trigger a production Ads conversion just to test.
4. Configure the approved administrator allowlist and deploy the reviewed application revision only after the owner approves. Verify staff login and denial for nonstaff.
5. Keep real partner logins disabled until the security and booking checks pass. Confirm the agreed commission terms, verify the intended partner's account identity, then link it. Do not use shared passwords or reuse the staging account. Verify a partner sees only their own referral and payment records.
6. Only after owner approval, invite the pilot partner. Commission is payable after the completed holiday; PTS and actual payments remain manual.

## Rollback

A failed migration transaction rolls back its changes. If a later rollout step fails, stop invitations, disable any new partner access and have the owner approve a recovery action. The prior application deployment can be restored independently of SQL. Do not restore broad customer-data grants while external partner accounts or sessions exist. A database restore is a separate operation that can discard intervening bookings; reconcile and preserve any new records before any restore. Review the backup and actual integration dependencies with the maintainer rather than running a destructive reverse migration.

## Repeatable synthetic test

Run `node scripts/production-portal-fixture.mjs > /tmp/pt-release-fixture.sql`. Execute the generated SQL only in the isolated staging database, never in production. It uses a temporary schema with production-style integer identifiers, required contact fields and GBP text prices, deliberately broad pre-migration grants, synthetic partner records and an exception-controlled rollback. It verifies all checks return true and leaves the existing pilot records unchanged. This is a schema fixture, not a full production clone or browser integration test.
