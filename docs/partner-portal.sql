-- Review on a disposable Supabase branch first. Requires dashboard-v1.
begin;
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

-- All customer and financial access goes through server-side handlers.
do $$
declare t text;
begin
  foreach t in array array['pt_partners','pt_commission_payments','quotations','participants',
    'partner_enquiries','tailored_event_requests','booking_workflows','booking_status_history',
    'hotel_requests','coach_notifications','payment_logs','cookie_consents']
  loop
    if to_regclass('public.'||t) is not null then
      execute format('alter table public.%I enable row level security',t);
      execute format('revoke all on public.%I from public, anon, authenticated',t);
      execute format('grant select,insert,update,delete on public.%I to service_role',t);
    end if;
  end loop;
end $$;
revoke insert,update,delete,truncate on public.events from public,anon,authenticated;

alter table public.quotations
  add column if not exists referral_code text,
  add column if not exists is_test boolean not null default false,
  add column commission_base numeric(10,2) check(commission_base>=0),
  add column locked_rate numeric(10,2),
  add column locked_kind text;

-- A later PAID/CONFIRMED transition must not reprice a booking.
create function public.lock_partner_terms() returns trigger language plpgsql
set search_path = '' as $$
begin
  new.referral_code := upper(trim(new.referral_code));
  if tg_op='UPDATE' and new.referral_code is distinct from old.referral_code then
    new.locked_rate := null;
    new.locked_kind := null;
    new.commission_base := null;
  end if;
  if upper(new.status) in ('CONFIRMED','PAID') and new.locked_rate is null then
    select rate,kind into new.locked_rate,new.locked_kind
      from public.pt_partners where code=new.referral_code and rate>0;
  end if;
  return new;
end $$;
create trigger partner_terms before insert or update on public.quotations
for each row execute function public.lock_partner_terms();
update public.quotations set referral_code=upper(trim(referral_code)) where referral_code is not null;
create index pt_ref_codes on public.quotations(referral_code);
create index pt_pay_codes on public.pt_commission_payments(code);

-- No customer fields or quotation identifiers in the partner projection.
create function public.pt_report(account uuid) returns jsonb language sql stable security invoker
set search_path = '' as $$
  select jsonb_build_object('name',p.name,'code',p.code,'kind',p.kind,'rate',p.rate,
    'referrals',r.total,'confirmed',r.confirmed,'pending',r.pending,
    'earned',r.earned,'paid',m.paid,'balance',r.earned-m.paid,'payments',m.items)
  from public.pt_partners p
  cross join lateral (
    select count(*) total,count(*) filter(where booked) confirmed,
      count(*) filter(where booked and fee is null) pending,
      coalesce(sum(fee) filter(where booked),0) earned
    from (
      select upper(status) in ('CONFIRMED','PAID') booked,
        case locked_kind when 'fixed' then locked_rate
          when 'percent' then round(commission_base*locked_rate/100,2) end fee
      from public.quotations
      where referral_code=p.code and is_test=false
        and upper(status) not like '%CANCEL%' and upper(status) not like '%TEST%'
    ) q
  ) r
  cross join lateral (
    select coalesce(sum(amount),0) paid,
      coalesce(jsonb_agg(jsonb_build_object('amount',amount,'date',recorded_at)
        order by recorded_at desc),'[]'::jsonb) items
    from public.pt_commission_payments where code=p.code
  ) m
  where p.user_id=account;
$$;
revoke all on function public.pt_report(uuid),public.lock_partner_terms() from public,anon,authenticated;
grant execute on function public.pt_report(uuid) to service_role;
commit;
