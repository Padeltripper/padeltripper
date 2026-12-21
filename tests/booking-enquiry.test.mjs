// Run with Node 24: node --test tests/booking-enquiry.test.mjs
// No real Supabase or Resend calls are made.
import assert from 'node:assert/strict';
import { test, beforeEach, afterEach } from 'node:test';
import { registerHooks } from 'node:module';

let inserted, sent;
const realFetch = globalThis.fetch;
const hook = registerHooks({
  resolve(specifier, context, nextResolve) {
    if (specifier === '@supabase/supabase-js') {
      return { url: 'data:text/javascript,export const createClient = () => globalThis.__ptMockSupabase;', shortCircuit: true };
    }
    if (specifier === '../data/events' || specifier === './paymentTerms') {
      return nextResolve(specifier + '.ts', context);
    }
    return nextResolve(specifier, context);
  },
});
const { handleBookingRequest } = await import('../src/lib/booking.ts');
hook.deregister();

const basePayload = {
  event_id: 104, event_name: 'Test date',
  full_name: 'Preview Test', email: 'preview@example.test',
  num_participants: 2, accepted_privacy_terms: true,
  referral_code: 'TESTPARTNER', special_requests: 'Are rackets available?',
};
const env = {
  RESEND_API_KEY: 'mock', NEXT_PUBLIC_SUPABASE_URL: 'https://example.test',
  SUPABASE_SERVICE_ROLE_KEY: 'mock',
};
function request(payload) {
  return new Request('https://example.test/api/booking', {
    method: 'POST', headers: {'Content-Type': 'application/json'}, body: JSON.stringify(payload),
  });
}

beforeEach(() => {
  inserted = []; sent = [];
  globalThis.__ptMockSupabase = {
    from(table) {
      if (table === 'events') {
        return { select: () => ({eq: () => ({maybeSingle: async () => ({data: {id: 104, start_date: '2099-05-18'}, error: null})})}) };
      }
      return {
        insert(payload) {
          inserted.push({table, payload});
          if (table === 'quotations') return { select: () => ({ single: async () => ({data: {id: 42}, error: null}) }) };
          return Promise.resolve({error: null});
        }
      };
    },
  };
  globalThis.fetch = async (url, options) => {
    assert.equal(url, 'https://api.resend.com/emails');
    sent.push(JSON.parse(options.body));
    return Response.json({id: 'mock-email'});
  };
});
afterEach(() => {
  globalThis.fetch = realFetch;
  delete globalThis.__ptMockSupabase;
});

test('enquiry without a phone or room preference reaches quotations and both emails', async () => {
  const res = await handleBookingRequest(request(basePayload), env);
  assert.equal(res.status, 200);
  assert.deepEqual(await res.json(), {ok: true, quotation_id: 42});
  assert.equal(inserted[0].payload.phone, null);
  assert.equal(inserted[0].payload.accommodation_type, '');
  assert.equal(inserted[0].payload.referral_code, 'TESTPARTNER');
  assert.equal(inserted[0].payload.special_requests, 'Are rackets available?');
  assert.equal(inserted[0].payload.status, 'SUBMITTED');
  assert.equal(inserted[1].table, 'participants');
  assert.equal(sent.length, 2);
  assert.match(sent[0].html, /Not provided/);
  assert.match(sent[1].html, /£200 deposit per person/);
  assert.match(sent[1].html, /90 days before arrival/);
});
test('valid optional phone is saved and invalid optional phone is rejected', async () => {
  let res = await handleBookingRequest(request({...basePayload, phone: '+44 7700 900123'}), env);
  assert.equal(res.status, 200);
  assert.equal(inserted[0].payload.phone, '+447700900123');
  for (const phone of ['abc', '+44', '123']) {
    const previous = inserted.length;
    res = await handleBookingRequest(request({...basePayload, phone}), env);
    assert.equal(res.status, 400);
    assert.equal(inserted.length, previous);
  }
});
test('missing email still rejects the request before storage or email', async () => {
  const res = await handleBookingRequest(request({...basePayload, email: ''}), env);
  assert.equal(res.status, 400);
  assert.equal(inserted.length, 0);
  assert.equal(sent.length, 0);
});
