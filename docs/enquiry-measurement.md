# Enquiry measurement

Google Ads destination: `AW-17214304135/grd6CLz3-aMcEIfftZBA` (existing **Submit lead form**, primary, count one, 30-day click window). GA4 destination: `G-QBW3MDZM2V`.

The website loads the Google tag directly after optional tracking is accepted. This replaces the published `GTM-5MS5QXVX` container, whose Ads conversion fired on generic `form_submit` events. Do not load that container alongside this implementation: its generic trigger can count unsuccessful submissions and duplicate successful leads. No new Ads conversion action is required.

`BookingForm` calls `trackBookingResult` only after `/api/booking` returns HTTP success and `ok: true`. A database quotation becomes transaction ID `quotation-<id>`. A confirmed email-backup enquiry has no quotation ID and uses a random enquiry ID. Failed requests, form opens, submit-button clicks and visits to `/booking-submitted` do not invoke a conversion. A synchronous submission lock prevents concurrent form requests. In-memory and session-storage checks suppress repeated conversion calls; Google Ads also receives the transaction ID for deduplication.

Each accepted, consented enquiry sends one Ads `conversion` and one GA4 `generate_lead`. Ads uses zero monetary value because a quotation request is not paid revenue. Do not additionally import GA4 `generate_lead` as a primary Ads goal; that would count the same lead twice. Existing Google-hosted message and lead-form goals are separate from the website form.

The existing cookie-choice key is retained. Before acceptance, or after rejection, no Google script or conversion is loaded. On acceptance, consent defaults precede Google configuration; analytics and ad storage are granted while ad user data and ad personalization remain denied. Enhanced conversions and Google signals are not enabled by this implementation. No form names, addresses, phone numbers or free text are included in the conversion/lead payload. Revocation clears stored attribution and tracking cookies and reloads the document.

UTM fields and GCLID are captured globally after consent and retained for the session, so entering on one page and navigating to the dates page preserves campaign attribution. The form reads attribution again at submission. Blocked storage must not interrupt a booking. Google Ads auto-tagging must be enabled in the account. The proposed campaign URL suffix is supplementary reporting, not a substitute for auto-tagging.

## Verification

- `node --experimental-strip-types --test tests/measurement.test.mjs` (Node 22.18+).
- `npm run lint` and `npm run build`.
- In a clean browser session, reject optional tracking and confirm no Google tag requests or conversions. Then accept tracking and confirm both configured destinations load once.
- Check a failed API submission does not send a conversion. For a successful test, use an approved test recipient or intercept the API in a non-production test environment so transactional emails and production leads are not created unintentionally.
- Inspect the Ads request destination and transaction ID. Refreshing the confirmation page must not send another conversion.
- Verify auto-tagging in Google Ads and use Tag Assistant to check the tag on the deployed website. A synthetic GCLID must never be treated as evidence of real Ads attribution. The first genuine ad-origin enquiry is the final attribution check; Ads reporting is not instantaneous.

Sources: [Google conversion setup](https://developers.google.com/tag-platform/devguides/conversions), [transaction-ID deduplication](https://support.google.com/google-ads/answer/6386790), [consent mode](https://developers.google.com/tag-platform/security/guides/consent).

## Partner portal previews

Google measurement and campaign attribution are disabled on all non-production hostnames, even when optional cookies are accepted. Partner referral attribution remains separate and can work on the protected preview without recording test enquiries in live Google Ads or GA4. Run `node --experimental-strip-types --test tests/measurement.test.mjs tests/referral.test.mjs` to verify both behaviours.
