-- Read-only. Run on isolated staging before and after the migration.
-- Missing relations have null columns. Compare with the handler payloads.
with required(name) as (values
 ('events'), ('quotations'), ('participants'), ('cookie_consents'),
 ('partner_enquiries'), ('tailored_event_requests'), ('booking_workflows'),
 ('booking_status_history'), ('hotel_requests'), ('coach_notifications'),
 ('payment_logs'), ('pt_partners'), ('pt_commission_payments'))
select r.name, c.relrowsecurity as rls,
  string_agg(a.attname || ' ' || format_type(a.atttypid,a.atttypmod), ', ' order by a.attnum) as columns
from required r left join pg_class c on c.oid=to_regclass('public.'||r.name)
left join pg_attribute a on a.attrelid=c.oid and a.attnum>0 and not a.attisdropped
group by r.name,c.relrowsecurity order by r.name;

-- After migration investigate every result. Include inherited grants and views.
select role_name, c.relname, privilege
from pg_class c cross join (values ('anon'),('authenticated')) roles(role_name)
cross join (values ('SELECT'),('INSERT'),('UPDATE'),('DELETE'),('TRUNCATE')) rights(privilege)
where c.relnamespace='public'::regnamespace and c.relkind in ('r','p','v','m')
and not (c.relname='events' and privilege='SELECT')
and (has_table_privilege(role_name,c.oid,privilege)
  or case when privilege in ('SELECT','INSERT','UPDATE')
     then has_any_column_privilege(role_name,c.oid,privilege) else false end)
order by 2,1,3;

-- Review callable privileged routines. pt_report must never appear.
select role_name, p.oid::regprocedure
from pg_proc p cross join (values ('anon'),('authenticated')) roles(role_name)
where p.pronamespace='public'::regnamespace and (p.prosecdef or p.proname='pt_report')
and has_function_privilege(role_name,p.oid,'EXECUTE');
