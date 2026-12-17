import { PGlite } from '@electric-sql/pglite';
import { setup } from '../scripts/staging.mjs';
import assert from 'node:assert/strict';
const db = new PGlite();
await db.exec(`create role anon; create role authenticated; create role service_role bypassrls;
  create schema auth; create table auth.users(id uuid primary key);`);
await db.exec(setup);
await assert.rejects(db.exec(setup), /empty staging/);
await db.exec('rollback');
for (const role of ['anon','authenticated']) {
  await db.exec('reset role; set role '+role);
  assert.equal((await db.query('select * from events')).rows.length,5);
  for (const table of ['pt_booking_fees','quotations','participants','pt_partners','pt_commission_payments',
    'partner_enquiries','tailored_event_requests','cookie_consents','booking_workflows',
    'booking_status_history','hotel_requests','coach_notifications','payment_logs'])
    await assert.rejects(db.query('select * from '+table),/permission denied/);
  await assert.rejects(db.query('delete from events'),/permission denied/);
}
await db.exec(`reset role;
  insert into auth.users values ('11111111-1111-4111-8111-111111111111');
  set role service_role;
  update pt_partners set user_id='11111111-1111-4111-8111-111111111111',rate=10;
  update events set end_date=current_date+10 where id=100;
  insert into quotations(event_id,referral_code,num_participants,special_requests)
    values(100,' padelrelay ',2,'Private room supplement £300');
  insert into participants(quotation_id) values(1);
  insert into booking_workflows(quotation_id) values(1);
  update quotations set status='CONFIRMED',commission_base=250 where id=1;`);
const report = async () => (await db.query("select pt_report('11111111-1111-4111-8111-111111111111') r")).rows[0].r;

const pay = (amount,ref='test') => db.exec(`insert into pt_commission_payments(reference,code,amount,recorded_by)
  values('${ref}','PADELRELAY',${amount},'22222222-2222-4222-8222-222222222222')`);
assert.equal((await report()).upcoming,149);
assert.equal((await report()).earned,0);
await assert.rejects(pay(1),/exceeds/);
await db.exec("update events set status='COMPLETED',base_price=900; update pt_partners set rate=25; update quotations set status='PAID'");
assert.equal((await report()).upcoming,149);
await db.exec("update events set end_date=(now() at time zone 'Europe/Madrid')::date");
assert.equal((await report()).earned,0);
await db.exec("update events set status='AVAILABLE',end_date=current_date-2");
assert.equal((await report()).earned,0);
await db.exec("update events set status='COMPLETED'");
assert.equal((await report()).earned,149);
await db.exec('update quotations set is_test=true');
assert.equal((await report()).earned,0);
await db.exec('update quotations set is_test=false');
await pay(49);
await assert.rejects(pay(49),/duplicate key/);
await assert.rejects(pay(100.01,'high'),/exceeds/);
await pay(100,'second');
assert.equal((await report()).balance,0);
await db.exec("update quotations set status='CANCELLED'");
assert.equal((await report()).balance,-149);
await db.exec("update quotations set referral_code='OTHER'");
assert.equal((await report()).referrals,0);
assert.equal((await db.query('select commission_base from quotations')).rows[0].commission_base,null);
await db.exec(`update pt_partners set kind='fixed', rate=15;
  insert into quotations(event_id,status,num_participants,referral_code) values (101,'PAID',2,'PADELRELAY');`);
assert.equal((await report()).earned,15);
await db.exec("update events set status='CANCELLED' where id=101");
assert.equal((await report()).earned,0);
await db.close();
console.log('Staging permissions, price and rate locks, completion, payment limits and cancellations passed');
