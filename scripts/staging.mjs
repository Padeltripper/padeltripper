// Print a single transaction for a brand new disposable project. No connection.
import { readFileSync } from 'node:fs';
const read = name => readFileSync(new URL('../docs/' + name + '.sql', import.meta.url), 'utf8');
const migration = read('partner-portal');
if (!/^begin;$/m.test(migration) || !/commit;\s*$/.test(migration)) throw Error('Review transaction boundaries');
const parts = [read('staging-base'), read('dashboard-v1'),
  migration.replace(/^begin;$/m, '').replace(/commit;\s*$/, ''), `
${read("commission-v2")}
revoke all on all sequences in schema public from public,anon,authenticated;
grant usage,select on all sequences in schema public to service_role;
commit;
select name,code,rate,user_id from public.pt_partners;
`];
export const setup = parts.join('\n');
if (import.meta.main) process.stdout.write(setup);
