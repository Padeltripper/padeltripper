import assert from 'node:assert/strict';
import { test } from 'node:test';
import { DEPOSIT_AMOUNT_GBP, BALANCE_DUE_DAYS, getPaymentFlow, getPaymentSummary } from '../src/lib/paymentTerms.ts';

test('uses deposit only more than 90 calendar days ahead', () => {
  const now = new Date('2026-12-21T18:00:00Z');
  assert.equal(DEPOSIT_AMOUNT_GBP, 200);
  assert.equal(BALANCE_DUE_DAYS, 90);
  assert.equal(getPaymentFlow('2027-03-21', now), 'full_payment');
  assert.equal(getPaymentFlow('2027-03-22', now), 'deposit');
  assert.equal(getPaymentFlow('2027-03-09', now), 'full_payment');
  assert.equal(getPaymentFlow('2027-04-20', now), 'deposit');
});
test('payment status cannot change early just because it is later in the day', () => {
  for (const hour of ['00:00:00', '23:59:59']) {
    assert.equal(getPaymentFlow('2027-03-22', new Date(`2026-12-21T${hour}Z`)), 'deposit');
  }
});
test('invalid or missing arrival dates fall back to full payment', () => {
  const now = new Date('2026-12-21T12:00:00Z');
  for (const value of [null, undefined, '', 'bad-date', '2027-02-30']) {
    assert.equal(getPaymentFlow(value, now), 'full_payment');
  }
});
test('payment copy matches the corresponding email flow for actual holiday dates', () => {
  const now = new Date('2026-12-21T12:00:00Z');
  assert.match(getPaymentSummary('2027-02-02', now), /Full payment/);
  assert.match(getPaymentSummary('2027-05-18', now), /£200 deposit per person/);
});
