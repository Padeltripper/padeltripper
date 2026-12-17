-- PROPOSED production migration. Review, backup and explicit approval required.
-- For an existing booking database without the portal schema. Never run on current staging.
begin;
set local lock_timeout = '5s';
set local statement_timeout = '60s';
-- Prevent new referral submissions between the preflight and installation.
lock table public.quotations in share row exclusive mode;

-- Stop if the starting state has changed, or historical referrals need reconciliation.
do $preflight$
declare t text;
begin
  foreach t in array array['quotations','participants','partner_enquiries','tailored_event_requests','booking_workflows','booking_status_history','hotel_requests','coach_notifications','payment_logs','cookie_consents','events'] loop
    if to_regclass('public.'||t) is null then raise exception 'Missing prerequisite: %',t; end if;
  end loop;
  if to_regclass('public.pt_partners') is not null or to_regclass('public.pt_commission_payments') is not null
     or to_regclass('public.pt_booking_fees') is not null
     or to_regprocedure('public.lock_partner_terms()') is not null
     or to_regprocedure('public.pt_report(uuid)') is not null
     or to_regprocedure('public.pt_check_payment()') is not null then
    raise exception 'Existing portal objects: use a reviewed upgrade instead';
  end if;
  if exists(select from public.quotations where nullif(btrim(referral_code),'') is not null) then
    raise exception 'Existing referrals require manual reconciliation before installation';
  end if;
  if not exists(select from pg_roles where rolname='service_role' and rolbypassrls) then
    raise exception 'Service role must bypass RLS';
  end if;
end $preflight$;

create table public.pt_partners (
  code text primary key check(code ~ '^[A-Z0-9_-]{3,32}$'),
  name text not null check(length(trim(name)) between 1 and 100),
  user_id uuid unique references auth.users(id) on delete set null,
  kind text not null check(kind in ('percent','fixed')),
  rate numeric(10,2) not null check(rate >= 0 and (kind='fixed' or rate<=100))
);
insert into public.pt_partners values ('PADELRELAY','Padel Relay',null,'percent',0);

create table public.pt_commission_payments (
  reference text primary key check(length(trim(reference)) between 1 and 80),
  code text not null references public.pt_partners,
  amount numeric(10,2) not null check(amount>0),
  recorded_by uuid not null,
  recorded_at timestamptz not null default now()
);


alter table public.quotations
  add column if not exists referral_code text,
  add column if not exists is_test boolean not null default false,
  add column commission_base numeric(10,2) check(commission_base>=0),
  add column locked_rate numeric(10,2),
  add column locked_kind text;


-- Lock rates and commission bases only at confirmation; no historical rows are rewritten.
create or replace function public.lock_partner_terms() returns trigger language plpgsql
set search_path = '' as $$
begin
  new.referral_code := upper(trim(new.referral_code));
  if tg_op='INSERT' or new.referral_code is distinct from old.referral_code then
    new.locked_rate := null;
    new.locked_kind := null;
    new.commission_base := null;
  else
    new.locked_rate := old.locked_rate;
    new.locked_kind := old.locked_kind;
    new.commission_base := old.commission_base;
    if new.event_id is distinct from old.event_id or new.num_participants is distinct from old.num_participants then
      new.commission_base := null;
    end if;
  end if;
  if upper(new.status) in ('CONFIRMED','PAID') and new.referral_code is not null then
    if new.locked_rate is null then
      select rate,kind into new.locked_rate,new.locked_kind
        from public.pt_partners where code=new.referral_code and rate>0;
    end if;
    if new.commission_base is null and new.num_participants between 1 and 16 then
      -- Existing live prices are GBP text, while a test schema may use numeric.
      -- Invalid currencies, ranges and malformed values remain pending review.
      select round((case when btrim(base_price::text) ~ '^£?[0-9]{1,6}(\.[0-9]{1,2})?$'
        then nullif(replace(btrim(base_price::text),'£','')::numeric,0) end) * new.num_participants,2)
        into new.commission_base from public.events where id=new.event_id;
    end if;
  end if;
  return new;
end $$;

create trigger partner_terms before insert or update on public.quotations
for each row execute function public.lock_partner_terms();
create index pt_ref_codes on public.quotations(referral_code);
create index pt_pay_codes on public.pt_commission_payments(code);

-- All customer, booking and finance access must use server-side handlers.
-- Remove old broad authenticated-user policies instead of relying solely on grants.
do $permissions$
declare t text; p record; s text;
begin
  foreach t in array array['quotations','participants','partner_enquiries','tailored_event_requests','booking_workflows','booking_status_history','hotel_requests','coach_notifications','payment_logs','cookie_consents','events','pt_partners','pt_commission_payments'] loop
    execute format('alter table public.%I enable row level security',t);
    for p in select policyname from pg_policies where schemaname='public' and tablename=t loop
      execute format('drop policy %I on public.%I',p.policyname,t);
    end loop;
    execute format('revoke all on public.%I from public,anon,authenticated',t);
    execute format('grant select,insert,update,delete on public.%I to service_role',t);
  end loop;
  foreach s in array array['booking_status_history_id_seq','coach_notifications_id_seq','cookie_consents_id_seq','events_id_seq','hotel_requests_id_seq','participants_id_seq','partner_enquiries_id_seq','payment_logs_id_seq','quotations_id_seq','tailored_event_requests_id_seq'] loop
    if to_regclass('public.'||s) is not null then
      execute format('revoke all on sequence public.%I from public,anon,authenticated',s);
      execute format('grant usage,select on sequence public.%I to service_role',s);
    end if;
  end loop;
  if to_regprocedure('public.rls_auto_enable()') is not null then
    revoke execute on function public.rls_auto_enable() from public,anon,authenticated;
  end if;
end $permissions$;
grant select on public.events to anon,authenticated;
create policy public_events on public.events for select to anon,authenticated using (is_public);

create view public.pt_booking_fees with (security_invoker=true) as
select q.id,q.referral_code,q.status,q.is_test,q.locked_kind,q.locked_rate,q.commission_base,
  e.end_date, e.status as holiday_status,
  upper(q.status) in ('PAID','CONFIRMED') as booked,
  coalesce(upper(e.status)='COMPLETED' and e.end_date < (now() at time zone 'Europe/Madrid')::date,false) as completed,
  case q.locked_kind when 'fixed' then q.locked_rate
    when 'percent' then round(q.commission_base*q.locked_rate/100,2) end as fee
from public.quotations q left join public.events e on e.id=q.event_id
where q.referral_code is not null;
revoke all on public.pt_booking_fees from public,anon,authenticated;
grant select on public.pt_booking_fees to service_role;

create or replace function public.pt_report(account uuid) returns jsonb language sql stable security invoker
set search_path = '' as $$
  select jsonb_build_object('name',p.name,'code',p.code,'kind',p.kind,'rate',p.rate,
    'referrals',r.total,'confirmed',r.confirmed,'pending',r.pending,'upcoming',r.upcoming,
    'earned',r.earned,'paid',m.paid,'balance',r.earned-m.paid,'payments',m.items)
  from public.pt_partners p
  cross join lateral (
    select count(*) total,count(*) filter(where booked) confirmed,
      count(*) filter(where booked and fee is null) pending,
      coalesce(sum(fee) filter(where booked and not completed),0) upcoming,
      coalesce(sum(fee) filter(where booked and completed),0) earned
    from public.pt_booking_fees
    where referral_code=p.code and is_test=false
      and upper(status) not like '%CANCEL%' and upper(status) not like '%TEST%'
      and coalesce(upper(holiday_status),'') not like '%CANCEL%'
  ) r
  cross join lateral (
    select coalesce(sum(amount),0) paid,
      coalesce(jsonb_agg(jsonb_build_object('amount',amount,'date',recorded_at)
        order by recorded_at desc),'[]'::jsonb) items
    from public.pt_commission_payments where code=p.code
  ) m where p.user_id=account;
$$;

-- Serialize payment records by partner, including concurrent submissions.
create function public.pt_check_payment() returns trigger language plpgsql security invoker
set search_path='' as $$
declare account uuid; available numeric;
begin
  select user_id into account from public.pt_partners where code=new.code for update;
  available := (public.pt_report(account)->>'balance')::numeric;
  if available is null or new.amount<=0 or new.amount>available then
    raise exception 'Payment exceeds the completed holiday balance';
  end if;
  return new;
end $$;
create trigger pt_check_payment before insert on public.pt_commission_payments
for each row execute function public.pt_check_payment();
revoke all on function public.pt_check_payment(),public.pt_report(uuid),public.lock_partner_terms() from public,anon,authenticated;
grant execute on function public.pt_report(uuid) to service_role;
revoke update,delete,truncate on public.pt_commission_payments from service_role;

-- Fail atomically if a direct or inherited grant still exposes a sensitive relation.
do $verify$
declare t text; r text; p text;
begin
  foreach t in array array['quotations','participants','partner_enquiries','tailored_event_requests','booking_workflows','booking_status_history','hotel_requests','coach_notifications','payment_logs','cookie_consents','pt_partners','pt_commission_payments','pt_booking_fees'] loop
    foreach r in array array['anon','authenticated'] loop
      foreach p in array array['SELECT','INSERT','UPDATE','DELETE','TRUNCATE'] loop
        if has_table_privilege(r,'public.'||t,p) or
          (case when p in ('SELECT','INSERT','UPDATE') then has_any_column_privilege(r,'public.'||t,p) else false end) then
          raise exception 'Unexpected % grant on % to %',p,t,r;
        end if;
      end loop;
    end loop;
  end loop;
  foreach r in array array['anon','authenticated'] loop
    if not has_table_privilege(r,'public.events','SELECT') or has_table_privilege(r,'public.events','INSERT,UPDATE,DELETE,TRUNCATE')
      or has_any_column_privilege(r,'public.events','INSERT,UPDATE')
      or has_function_privilege(r,'public.pt_report(uuid)','EXECUTE') then
      raise exception 'Unexpected public event or report permissions for %',r;
    end if;
  end loop;
  if not has_function_privilege('service_role','public.pt_report(uuid)','EXECUTE') then
    raise exception 'Server report access missing';
  end if;
end $verify$;
notify pgrst, 'reload schema';
commit;
