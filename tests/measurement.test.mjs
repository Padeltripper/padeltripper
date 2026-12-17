import assert from 'node:assert/strict';
import { beforeEach, test } from 'node:test';

let measurement;
let scripts;
let local;
let session;
let sequence = 0;
function storage() {
  const entries = new Map();
  return { getItem: key => entries.get(key) ?? null, setItem: (key, value) => entries.set(key, value), removeItem: key => entries.delete(key) };
}
function events() { return (window.dataLayer || []).map(entry => Array.from(entry)).filter(entry => entry[0] === 'event'); }

beforeEach(async () => {
  local = storage(); session = storage(); scripts = [];
  globalThis.window = { localStorage: local, sessionStorage: session, location: { hostname: 'padeltripper.com', search: '' } };
  globalThis.document = {
    getElementById: id => scripts.find(script => script.id === id),
    createElement: () => ({}), head: { appendChild: script => scripts.push(script) },
  };
  measurement = await import(`../src/lib/measurement.ts?test=${++sequence}`);
});

test('no Google script, attribution storage or conversion before consent or after rejection', () => {
  window.location.search = '?gclid=synthetic-test&utm_source=google';
  for (const choice of [null, 'no']) {
    if (choice) local.setItem(measurement.COOKIE_CHOICE_KEY, choice);
    measurement.startMeasurement();
    assert.equal(measurement.trackBookingResult(true, { ok: true, quotation_id: 1 }, 'test'), false);
    assert.equal(measurement.getBookingAttribution().gclid, '');
  }
  assert.equal(scripts.length, 0);
  assert.equal(session.getItem('pt_attribution'), null);
});

test('consent initializes existing Ads/GA4 destinations once, with denied defaults before config', () => {
  local.setItem(measurement.COOKIE_CHOICE_KEY, 'yes');
  measurement.startMeasurement(); measurement.startMeasurement();
  assert.equal(scripts.length, 1);
  assert.match(scripts[0].src, /gtag\/js\?id=AW-17214304135$/);
  const commands = window.dataLayer.map(entry => Array.from(entry));
  assert.deepEqual(commands[0].slice(0, 2), ['consent', 'default']);
  assert.equal(commands[0][2].ad_user_data, 'denied');
  assert.equal(commands[1][2].ad_storage, 'granted');
  assert.deepEqual(commands.filter(c => c[0] === 'config').map(c => c[1]), [measurement.ADS_ID, measurement.ANALYTICS_ID]);
});

test('HTTP and API failures never convert', () => {
  local.setItem(measurement.COOKIE_CHOICE_KEY, 'yes');
  assert.equal(measurement.trackBookingResult(false, { ok: true }, 'failed-http'), false);
  assert.equal(measurement.trackBookingResult(true, { ok: false }, 'failed-api'), false);
  assert.equal(measurement.trackBookingResult(true, {}, 'missing-ok'), false);
  assert.equal(events().length, 0);
});

test('confirmed enquiry sends one Ads conversion plus one GA4 lead with no form PII', () => {
  local.setItem(measurement.COOKIE_CHOICE_KEY, 'yes');
  const result = { ok: true, quotation_id: 42, email: 'private@example.test', phone: '+441234567890', full_name: 'Private Test' };
  assert.equal(measurement.trackBookingResult(true, result, 'fallback'), true);
  assert.equal(measurement.trackBookingResult(true, result, 'different-fallback'), false);
  assert.equal(events().length, 2);
  assert.deepEqual(events()[0], ['event', 'conversion', { send_to: measurement.ADS_LEAD_DESTINATION, transaction_id: 'quotation-42', value: 0, currency: 'GBP' }]);
  assert.deepEqual(events()[1], ['event', 'generate_lead', { send_to: measurement.ANALYTICS_ID }]);
  assert.doesNotMatch(JSON.stringify(window.dataLayer), /private@example|Private Test|441234567890/);
});

test('persisted enquiry IDs suppress repeat conversion after a reload', () => {
  local.setItem(measurement.COOKIE_CHOICE_KEY, 'yes');
  session.setItem('pt-measured-enquiries-v1', JSON.stringify(['quotation-43']));
  assert.equal(measurement.trackBookingResult(true, { ok: true, quotation_id: 43 }, 'test'), false);
  assert.equal(events().length, 0);
});

test('email-backup successes without a quotation ID use a distinct deduplicated enquiry ID', () => {
  local.setItem(measurement.COOKIE_CHOICE_KEY, 'yes');
  assert.equal(measurement.trackBookingResult(true, { ok: true, backup_only: true }, 'backup-a'), true);
  assert.equal(measurement.trackBookingResult(true, { ok: true }, 'backup-a'), false);
  assert.equal(measurement.trackBookingResult(true, { ok: true }, 'backup-b'), true);
  assert.equal(events()[0][2].transaction_id, 'enquiry-backup-a');
  assert.equal(events()[2][2].transaction_id, 'enquiry-backup-b');
});

test('attribution survives client navigation, only accepts known fields, replaces a new campaign', () => {
  local.setItem(measurement.COOKIE_CHOICE_KEY, 'yes');
  window.location.search = '?gclid=synthetic-click&utm_source=google&utm_campaign=holidays&email=private@example.test';
  assert.equal(measurement.getBookingAttribution().utm_campaign, 'holidays');
  window.location.search = '';
  assert.equal(measurement.getBookingAttribution().gclid, 'synthetic-click');
  assert.doesNotMatch(session.getItem('pt_attribution'), /email|private/);
  window.location.search = '?utm_source=newsletter';
  assert.equal(measurement.getBookingAttribution().gclid, '');
});

test('blocked storage never throws or turns a successful booking into an error', () => {
  local.setItem(measurement.COOKIE_CHOICE_KEY, 'yes');
  window.sessionStorage = { getItem() { throw Error('blocked'); }, setItem() { throw Error('blocked'); } };
  assert.equal(measurement.trackBookingResult(true, { ok: true, quotation_id: 44 }, 'test'), true);
  assert.equal(measurement.trackBookingResult(true, { ok: true, quotation_id: 44 }, 'test'), false);
  window.localStorage = { getItem() { throw Error('blocked'); } };
  assert.doesNotThrow(() => measurement.startMeasurement());
  assert.equal(measurement.trackBookingResult(true, { ok: true, quotation_id: 45 }, 'test'), false);
});

test('withdrawal removes stored attribution and prevents later conversions', () => {
  local.setItem(measurement.COOKIE_CHOICE_KEY, 'yes');
  window.location.search = '?gclid=synthetic-click';
  measurement.startMeasurement();
  local.setItem(measurement.COOKIE_CHOICE_KEY, 'no');
  measurement.clearMeasurementAttribution();
  assert.equal(session.getItem('pt_attribution'), null);
  assert.equal(measurement.trackBookingResult(true, { ok: true, quotation_id: 46 }, 'test'), false);
  assert.equal(events().length, 0);
});


test('preview bookings cannot send production tracking, even with cookie consent', () => {
  local.setItem(measurement.COOKIE_CHOICE_KEY, 'yes');
  window.location.hostname = 'dev-partner-portal.padeltripper.pages.dev';
  window.location.search = '?gclid=synthetic-preview';
  measurement.startMeasurement();
  assert.equal(measurement.trackBookingResult(true, { ok: true, quotation_id: 1 }, 'preview'), false);
  assert.equal(measurement.getBookingAttribution().gclid, '');
  assert.equal(scripts.length, 0);
  assert.equal(events().length, 0);
});
