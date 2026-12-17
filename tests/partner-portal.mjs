// Run with @electric-sql/pglite installed locally. No network or live credentials.
import { PGlite } from '@electric-sql/pglite';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
const db = new PGlite();
const a = '11111111-1111-4111-8111-111111111111';
const b = '22222222-2222-4222-8222-222222222222';
await db.exec(`
create role anon;
create role authenticated;
create role service_role bypassrls;
create schema auth;
create table auth.users(id uuid primary key);
insert into auth.users values ('${a}'),('${b}');
create table events(id int);
create table quotations(id int primary key,status text,email text default 'private@example.org');
grant select(email) on quotations to authenticated,anon;
grant all on quotations to authenticated,anon;
`);
await db.exec(readFileSync('docs/partner-portal.sql', 'utf8'));
await db.exec(readFileSync('docs/staging-checks.sql', 'utf8'));
await db.exec(`
set role service_role;
update pt_partners set user_id='${a}',rate=12.5;
insert into pt_partners values('OTHER','Other','${b}','fixed',60);
insert into quotations(id,status,referral_code,commission_base,is_test) values
(1,'CONFIRMED',' padelrelay ',100.12,false),
(2,'SUBMITTED','PADELRELAY',100,false),
(3,'CANCELLED','PADELRELAY',500,false),
(4,'PAID','PADELRELAY',500,true),
(5,'PAID','OTHER',null,false),
(6,'CONFIRMED','PADELRELAY',null,false);
update pt_partners set rate=25 where code='PADELRELAY';
update quotations set status='PAID' where id=1;
insert into pt_commission_payments(reference,code,amount,recorded_by) values('private','PADELRELAY',5,'${b}');
`);
async function report(id) {
  return (await db.query('select pt_report($1) as r', [id])).rows[0].r;
}
const r = await report(a);
assert.deepEqual(
  [r.referrals, r.confirmed, r.pending, r.earned, r.paid, r.balance],
  [3, 2, 1, 12.52, 5, 7.52],
);
assert.doesNotMatch(JSON.stringify(r), /private|OTHER|email|quotation|user_id/);
assert.equal((await report(b)).earned, 60);
assert.equal(await report(null), null);
await db.exec("update quotations set status='CANCELLED' where id=1");
assert.equal((await report(a)).balance, -5);
await assert.rejects(
  db.exec(
    'insert into pt_commission_payments select * from pt_commission_payments',
  ),
  /duplicate key/,
);
await assert.rejects(db.exec(`update pt_partners set user_id='${a}' where code='OTHER'`), /duplicate key/);
await db.exec("update pt_partners set user_id=null where code='PADELRELAY'");
assert.equal(await report(a), null);
assert.equal((await report(b)).earned, 60);
for (const role of ['anon', 'authenticated']) {
  await db.exec('reset role; set role ' + role);
  for (const query of [
    'select email from quotations',
    'select * from quotations',
    'select * from pt_partners',
    'delete from pt_commission_payments',
    `select pt_report('${a}')`,
  ])
    await assert.rejects(db.exec(query), /permission denied/);
}
await db.close();
console.log('Partner SQL isolation and accounting passed');
