import assert from 'node:assert/strict';
import { build } from 'esbuild';
import { createRequire } from 'node:module';

// Bundle the same handler used by Pages Functions and the Next route.
const bundle = await build({entryPoints:['src/lib/booking.ts'], platform:'node',
  bundle:true, external:['@supabase/supabase-js'], write:false, format:'cjs'});
const mod = {};
new Function('module','require',bundle.outputFiles[0].text)(mod,createRequire(import.meta.url));
const env = { NEXT_PUBLIC_SUPABASE_URL:'https://mock.invalid',
  SUPABASE_SERVICE_ROLE_KEY:'server', RESEND_API_KEY:'fake', RESEND_FROM_EMAIL:'from@example.org' };
const lead = {event_id:68, email:'buyer@example.org', full_name:'<Buyer>',
  phone:'+441234567890', num_participants:2, accepted_privacy_terms:true,
  referral_code:' padelrelay ', status:'PAID', locked_rate:100};
const mail = [], rows = [];
globalThis.fetch = async (url, init) => {
  const {hostname,pathname} = new URL(url);
  if (hostname === 'api.resend.com') {
    mail.push(JSON.parse(init.body));
    return Response.json({});
  }
  assert.equal(hostname,'mock.invalid');
  if (pathname.endsWith('/events')) return Response.json([{id:68,start_date:'2030-01-01'}]);
  rows.push(JSON.parse(init.body));
  return Response.json({id:42});
};
const submit = (body, config=env, origin='https://test.invalid') =>
  mod.exports.handleBookingRequest(new Request('https://test.invalid/api/booking',{
    method:'POST', headers:{origin,'Content-Type':'application/json'},body:JSON.stringify(body)
  }),config);
for (const patch of [{accepted_privacy_terms:false,message:'x'}, {num_participants:17},
  {event_id:0}, {participants:[null]}, {email:'a,b@example.org'}])
  assert.equal((await submit({...lead,...patch})).status,400);
assert.equal((await submit(lead,env,'https://other.invalid')).status,403);
assert.equal((await submit({...lead,special_requests:'x'.repeat(65536)})).status,413);
assert.equal(rows.length+mail.length,0);
assert.deepEqual(await (await submit(lead)).json(),{ok:true,quotation_id:42});
assert.equal(rows[0].referral_code,'PADELRELAY');
assert.equal(rows[0].status,'SUBMITTED');
assert.equal(rows[0].locked_rate,undefined);
assert.equal(rows[1][0].quotation_id,42);
assert.equal(mail.length,2);
assert.equal(mail[0].reply_to,lead.email);
assert.equal(mail[1].to,lead.email);
assert.match(mail[1].html,/deposit payment instructions/);
assert.ok(mail.every(m=>m.html.includes('&lt;Buyer&gt;')));
assert.equal((await (await submit(lead,{...env,NEXT_PUBLIC_SUPABASE_URL:''})).json()).backup_only,true);
assert.match(mail[2].subject,/URGENT/);
assert.equal(mail[3].to,lead.email);
assert.match(mail[3].html,/full payment instructions/);
assert.equal((await submit({name:'Test',email:lead.email,message:'Question'})).status,200);
assert.equal(mail.length,5);
console.log('Booking, referral, notifications, emergency backup and legacy enquiry passed');
const staging = {...env, RESEND_API_KEY:'PT_STAGING_NO_MAIL'};
assert.equal((await submit(lead,staging)).status,200);
assert.equal((await submit(lead,{...staging,NEXT_PUBLIC_SUPABASE_URL:''})).status,500);
assert.equal(mail.length,5,'No Resend requests in staging, including backup');
