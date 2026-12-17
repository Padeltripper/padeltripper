// Keep these destinations aligned with the existing Padel Tripper accounts.
export const ADS_ID = 'AW-17214304135';
export const ADS_LEAD_DESTINATION = `${ADS_ID}/grd6CLz3-aMcEIfftZBA`;
export const ANALYTICS_ID = 'G-QBW3MDZM2V';
export const COOKIE_CHOICE_KEY = 'pt-cookie-choice-v1';
const attributionKey = 'pt_attribution';
const completedKey = 'pt-measured-enquiries-v1';
const measured = new Set<string>();
const attributionFields = ['utm_source', 'utm_medium', 'utm_campaign', 'utm_content', 'utm_term', 'gclid'] as const;
type Attribution = Record<(typeof attributionFields)[number], string>;
type MeasurementWindow = Window & { dataLayer?: unknown[]; gtag?: (...args: unknown[]) => void };

export function hasMeasurementConsent(): boolean {
  // Preview and local bookings must never enter live Google Ads or Analytics reporting.
  try { return typeof window !== 'undefined' && ['padeltripper.com', 'www.padeltripper.com'].includes(window.location.hostname) && window.localStorage.getItem(COOKIE_CHOICE_KEY) === 'yes'; }
  catch { return false; }
}

export function getBookingAttribution(): Attribution {
  const empty = Object.fromEntries(attributionFields.map(key => [key, ''])) as Attribution;
  if (!hasMeasurementConsent()) return empty;
  const params = new URLSearchParams(window.location.search);
  const current = Object.fromEntries(attributionFields.map(key => [key, (params.get(key) || '').slice(0, 500)])) as Attribution;
  try {
    if (Object.values(current).some(Boolean)) {
      window.sessionStorage.setItem(attributionKey, JSON.stringify(current));
      return current;
    }
    const stored = JSON.parse(window.sessionStorage.getItem(attributionKey) || '{}');
    return Object.fromEntries(attributionFields.map(key => [key, typeof stored?.[key] === 'string' ? stored[key].slice(0, 500) : ''])) as Attribution;
  } catch { return current; }
}

export function startMeasurement(): void {
  if (!hasMeasurementConsent() || document.getElementById('pt-google-tag')) return;
  const w = window as MeasurementWindow;
  w.dataLayer = w.dataLayer || [];
  // gtag requires an Arguments object, rather than a plain array.
  w.gtag = function () { w.dataLayer!.push(arguments); };
  w.gtag('consent', 'default', {
    ad_storage: 'denied', analytics_storage: 'denied',
    ad_user_data: 'denied', ad_personalization: 'denied',
  });
  w.gtag('consent', 'update', { ad_storage: 'granted', analytics_storage: 'granted' });
  w.gtag('set', 'allow_ad_personalization_signals', false);
  w.gtag('js', new Date());
  w.gtag('config', ADS_ID, { allow_enhanced_conversions: false });
  w.gtag('config', ANALYTICS_ID, { allow_google_signals: false });
  getBookingAttribution();
  const script = document.createElement('script');
  script.id = 'pt-google-tag';
  script.async = true;
  script.src = `https://www.googletagmanager.com/gtag/js?id=${ADS_ID}`;
  document.head.appendChild(script);
}

export function clearMeasurementAttribution(): void {
  try { window.sessionStorage.removeItem(attributionKey); } catch { /* Storage can be blocked. */ }
}

// Invoke only with the booking API result, never from a submit click or thank-you page load.
// No contact details or form contents are sent to Google.
export function trackBookingResult(
  responseOk: boolean,
  result: { ok?: boolean; quotation_id?: number },
  fallbackId: string,
): boolean {
  if (!responseOk || result.ok !== true || !hasMeasurementConsent()) return false;
  try {
    const transactionId = Number.isSafeInteger(result.quotation_id) && result.quotation_id! > 0
      ? `quotation-${result.quotation_id}` : `enquiry-${fallbackId}`;
    if (!fallbackId && !result.quotation_id) return false;
    if (measured.has(transactionId)) return false;
    let saved: string[] = [];
    try {
      const parsed = JSON.parse(window.sessionStorage.getItem(completedKey) || '[]');
      if (Array.isArray(parsed)) saved = parsed.filter(value => typeof value === 'string');
    } catch { /* In-memory deduplication still applies. */ }
    if (saved.includes(transactionId)) return false;
    startMeasurement();
    const w = window as MeasurementWindow;
    if (!w.gtag) return false;
    w.gtag('event', 'conversion', {
      send_to: ADS_LEAD_DESTINATION, transaction_id: transactionId,
      // An enquiry is not a paid booking or holiday revenue.
      value: 0, currency: 'GBP',
    });
    w.gtag('event', 'generate_lead', { send_to: ANALYTICS_ID });
    measured.add(transactionId);
    try { window.sessionStorage.setItem(completedKey, JSON.stringify([...saved, transactionId].slice(-100))); }
    catch { /* Tracking must never prevent enquiry confirmation. */ }
    return true;
  } catch { return false; }
}
