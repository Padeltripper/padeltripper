-- Incremental migration for the existing portal. Apply as a single transaction.
-- Existing confirmed bases need review before migration on any populated system.
do $$
begin
  if exists (select from public.quotations where referral_code is not null and upper(status) in ('CONFIRMED','PAID'))
     or exists (select from public.pt_commission_payments) then
    raise exception 'Reconcile existing confirmed referrals and payments before migration';
  end if;
end $$;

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
      select round(base_price * new.num_participants,2) into new.commission_base
        from public.events where id=new.event_id and base_price>0 and base_price<'Infinity'::numeric;
    end if;
  end if;
  return new;
end $$;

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
notify pgrst, 'reload schema';
