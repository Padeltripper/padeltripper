import assert from 'node:assert/strict';
import { beforeEach, test } from 'node:test';
import { getPartnerReferral } from '../src/lib/referral.ts';
let store;
beforeEach(() => {
  store = new Map();
  globalThis.window = { location: { search: '' }, sessionStorage: {
    getItem: key => store.get(key) ?? null,
    setItem: (key, value) => store.set(key, value),
  }};
});
test('referral code is normalised and survives navigation without advertising consent', () => {
  window.location.search = '?ref=padelrelay&utm_source=google';
  assert.equal(getPartnerReferral(), 'PADELRELAY');
  window.location.search = '';
  assert.equal(getPartnerReferral(), 'PADELRELAY');
});
test('a different valid partner replaces a stored referral', () => {
  store.set('pt_ref', 'PADELRELAY');
  window.location.search = '?ref=second-partner';
  assert.equal(getPartnerReferral(), 'SECOND-PARTNER');
  assert.equal(store.get('pt_ref'), 'SECOND-PARTNER');
});
test('invalid URL and storage codes are not prefilled', () => {
  window.location.search = '?ref=%3Cscript%3E';
  assert.equal(getPartnerReferral(), '');
  window.location.search = '';
  store.set('pt_ref', 'bad code');
  assert.equal(getPartnerReferral(), '');
});
test('referral attribution survives storage denial on the current URL', () => {
  Object.defineProperty(window, 'sessionStorage', { get() { throw Error('blocked'); } });
  window.location.search = '?ref=PADELRELAY';
  assert.equal(getPartnerReferral(), 'PADELRELAY');
  window.location.search = '';
  assert.equal(getPartnerReferral(), '');
});
