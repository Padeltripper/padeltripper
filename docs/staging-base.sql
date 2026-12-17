-- FRESH ISOLATED SUPABASE PROJECT ONLY. Use the complete generated setup.
-- Run before creating test users. Never run on an existing site.
begin;
do $$
begin
  if exists (select from pg_tables where schemaname='public')
     or exists (select from auth.users) then
    raise exception 'Expected an empty staging project without users or public tables';
  end if;
end $$;

create table public.events (
  id bigint primary key, name text, start_date date, end_date date,
  status text default 'AVAILABLE', base_price numeric, max_participants integer,
  current_participants integer default 0, is_public boolean default true
);
insert into public.events(id,name,start_date,end_date,base_price)
select id, 'Pilot ' || id, d, d+3, 745 from (values
 (100,date '2027-02-02'),(101,date '2027-02-23'),(102,date '2027-03-09'),
 (103,date '2027-04-20'),(104,date '2027-05-18')) dates(id,d);
alter table public.events enable row level security;
revoke all on public.events from public,anon,authenticated;
grant select on public.events to anon,authenticated;
create policy public_events on public.events for select to anon,authenticated using (is_public);
grant select,insert,update,delete on public.events to service_role;

create table public.quotations (
  id bigserial primary key, event_id bigint references public.events,
  full_name text, email text, phone text, num_participants integer,
  accommodation_type text, dietary_requirements text, special_requests text,
  status text default 'SUBMITTED', payment_status text default 'pending',
  utm_source text, utm_medium text, utm_campaign text, utm_content text, utm_term text,
  gclid text, created_at timestamptz default now()
);
create table public.participants (
  id bigserial primary key, quotation_id bigint references public.quotations on delete cascade,
  full_name text, email text, padel_level text, status text, trip_goals text,
  special_requirements text, equipment_rental boolean, created_at timestamptz default now()
);
create table public.tailored_event_requests (
  id bigserial primary key, full_name text, email text, phone text, event_type text,
  group_size text, preferred_dates text, destination text, budget_range text,
  message text, status text, source text, accepted_privacy_terms boolean,
  confirmed_group_authority boolean, created_at timestamptz default now()
);
create table public.cookie_consents (
  id bigserial primary key, decision text, policy_version text, client_id text,
  user_agent text, ip_address text, created_at timestamptz default now()
);
