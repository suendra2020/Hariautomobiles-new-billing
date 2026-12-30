-- =====================================================================
-- HARI AUTOMOBILES BILLING — SUPABASE SQL SCHEMA & ROW LEVEL SECURITY
-- =====================================================================
-- Run this entire script once in Supabase Dashboard -> SQL Editor.
-- IMPORTANT:
-- 1. In Authentication -> Providers -> Email:
--    Turn OFF "Allow new users to sign up" (no public sign-up).
-- 2. In Authentication -> Users -> Add user -> Create new user:
--    Create each staff member's email & password.
-- 3. Add each created staff user's ID to public.staff_users:
--    INSERT INTO public.staff_users (user_id, email, full_name, role)
--    VALUES ('PASTE-AUTH-USER-UUID-HERE', 'staff@example.com', 'Staff Name', 'staff');
-- =====================================================================

create extension if not exists pgcrypto;

-- 1. Approved staff allowlist
create table if not exists public.staff_users (
  user_id uuid primary key references auth.users(id) on delete cascade,
  email text not null unique,
  full_name text not null default '',
  role text not null default 'staff' check (role in ('owner', 'staff')),
  created_at timestamptz not null default now()
);

-- Security-definer helper for RLS checks
create or replace function public.is_approved_staff()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.staff_users
    where user_id = auth.uid()
  );
$$;

revoke all on function public.is_approved_staff() from public;
grant execute on function public.is_approved_staff() to authenticated;

-- 2. Customers table
create table if not exists public.customers (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  phone text not null unique check (phone ~ '^[0-9]{10}$'),
  address text not null default '',
  email text not null default '',
  customer_type text not null default '' check (customer_type in ('', 'New', 'Old')),
  preferred_language text not null default '' check (preferred_language in ('', 'Tamil', 'Telugu', 'Hindi', 'Malayalam', 'Kannada')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists customers_phone_idx on public.customers (phone);

-- 3. Vehicles table
create table if not exists public.vehicles (
  id uuid primary key default gen_random_uuid(),
  customer_id uuid references public.customers(id) on delete set null,
  reg_no text not null unique,
  model text not null,
  last_km integer,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists vehicles_reg_no_idx on public.vehicles (reg_no);
create index if not exists vehicles_customer_id_idx on public.vehicles (customer_id);

-- 4. Parts & work catalog
create table if not exists public.parts_catalog (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  normalized_name text not null unique,
  category text not null default 'Part' check (category in ('Part', 'Work', 'Replacement')),
  last_rate numeric(12, 2),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists parts_catalog_norm_idx on public.parts_catalog (normalized_name);

-- 5. Sequential bill counters (safe under concurrent submits)
create table if not exists public.bill_counters (
  prefix text not null,
  year integer not null,
  last_number integer not null default 0,
  primary key (prefix, year)
);

-- 6. Bills (Jobs) table
create table if not exists public.bills (
  id uuid primary key default gen_random_uuid(),
  client_request_id uuid not null unique,
  bill_no text not null unique,
  bill_type text not null check (bill_type in ('Estimate', 'Cash Bill')),
  status text not null default 'Open' check (status in ('Open', 'Paid', 'Cancelled')),
  customer_id uuid references public.customers(id) on delete set null,
  vehicle_id uuid references public.vehicles(id) on delete set null,
  customer_name text not null,
  customer_phone text not null check (customer_phone ~ '^[0-9]{10}$'),
  customer_address text not null default '',
  customer_email text not null default '',
  customer_type text not null default '' check (customer_type in ('', 'New', 'Old')),
  preferred_language text not null default '' check (preferred_language in ('', 'Tamil', 'Telugu', 'Hindi', 'Malayalam', 'Kannada')),
  vehicle_reg text not null,
  vehicle_model text not null,
  km integer,
  date_received date not null,
  date_delivered date,
  parts_total numeric(12, 2) not null default 0,
  labour_total numeric(12, 2) not null default 0,
  grand_total numeric(12, 2) not null default 0,
  notes text not null default '',
  checkup_due text not null default '',
  service_due text not null default '',
  technician text not null default '',
  adviser text not null default '',
  created_by uuid references auth.users(id) on delete set null default auth.uid(),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists bills_created_at_idx on public.bills (created_at desc);
create index if not exists bills_date_received_idx on public.bills (date_received desc);
create index if not exists bills_phone_idx on public.bills (customer_phone);
create index if not exists bills_vehicle_reg_idx on public.bills (vehicle_reg);

-- 7. Bill line items table
create table if not exists public.bill_items (
  id uuid primary key default gen_random_uuid(),
  bill_id uuid not null references public.bills(id) on delete cascade,
  sl_no integer not null,
  particulars text not null,
  qty numeric(10, 2) not null default 1 check (qty >= 0),
  rate numeric(12, 2) not null default 0 check (rate >= 0),
  amount numeric(12, 2) not null default 0 check (amount >= 0),
  labour numeric(12, 2) not null default 0 check (labour >= 0)
);

create index if not exists bill_items_bill_id_idx on public.bill_items (bill_id, sl_no);

-- =====================================================================
-- ROW LEVEL SECURITY — APPROVED STAFF ONLY
-- =====================================================================
alter table public.staff_users enable row level security;
alter table public.customers enable row level security;
alter table public.vehicles enable row level security;
alter table public.parts_catalog enable row level security;
alter table public.bill_counters enable row level security;
alter table public.bills enable row level security;
alter table public.bill_items enable row level security;

-- staff_users: approved staff can read their own row (no recursive subquery)
drop policy if exists "staff_users_read_self" on public.staff_users;
create policy "staff_users_read_self" on public.staff_users
  for select to authenticated
  using (user_id = auth.uid());

-- customers
drop policy if exists "customers_staff_all" on public.customers;
create policy "customers_staff_all" on public.customers
  for all to authenticated
  using (public.is_approved_staff())
  with check (public.is_approved_staff());

-- vehicles
drop policy if exists "vehicles_staff_all" on public.vehicles;
create policy "vehicles_staff_all" on public.vehicles
  for all to authenticated
  using (public.is_approved_staff())
  with check (public.is_approved_staff());

-- parts_catalog
drop policy if exists "parts_catalog_staff_all" on public.parts_catalog;
create policy "parts_catalog_staff_all" on public.parts_catalog
  for all to authenticated
  using (public.is_approved_staff())
  with check (public.is_approved_staff());

-- bill_counters (no direct client writes needed; RPC handles increment)
drop policy if exists "bill_counters_staff_read" on public.bill_counters;
create policy "bill_counters_staff_read" on public.bill_counters
  for select to authenticated
  using (public.is_approved_staff());

-- bills
drop policy if exists "bills_staff_all" on public.bills;
create policy "bills_staff_all" on public.bills
  for all to authenticated
  using (public.is_approved_staff())
  with check (public.is_approved_staff());

-- bill_items
drop policy if exists "bill_items_staff_all" on public.bill_items;
create policy "bill_items_staff_all" on public.bill_items
  for all to authenticated
  using (public.is_approved_staff())
  with check (public.is_approved_staff());

-- =====================================================================
-- ATOMIC SAVE RPC (NO DUPLICATE SUBMISSIONS, AUTO BILL NUMBER)
-- =====================================================================
create or replace function public.save_bill_with_items(
  p_bill jsonb,
  p_items jsonb
)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_bill_id uuid;
  v_client_request_id uuid;
  v_existing_bill public.bills%rowtype;
  v_customer_id uuid;
  v_vehicle_id uuid;
  v_bill_no text;
  v_prefix text;
  v_year integer;
  v_next_num integer;
  v_bill_type text;
  v_status text;
  v_phone text;
  v_customer_type text;
  v_language text;
  v_reg text;
  v_model text;
  v_km integer;
  v_date_received date;
  v_date_delivered date;
  v_parts_total numeric(12, 2) := 0;
  v_labour_total numeric(12, 2) := 0;
  v_grand_total numeric(12, 2) := 0;
  v_item jsonb;
  v_sl integer := 0;
  v_part_name text;
  v_norm_name text;
  v_qty numeric(10, 2);
  v_rate numeric(12, 2);
  v_amount numeric(12, 2);
  v_labour numeric(12, 2);
  v_saved_bill jsonb;
  v_saved_items jsonb;
begin
  if not public.is_approved_staff() then
    raise exception 'Only approved staff can save bills.';
  end if;

  v_client_request_id := nullif(p_bill->>'client_request_id', '')::uuid;
  if v_client_request_id is null then
    raise exception 'Missing request ID.';
  end if;

  v_bill_type := coalesce(p_bill->>'bill_type', 'Cash Bill');
  if v_bill_type not in ('Estimate', 'Cash Bill') then
    raise exception 'Invalid bill type.';
  end if;

  v_status := coalesce(p_bill->>'status', 'Open');
  if v_status not in ('Open', 'Paid', 'Cancelled') then
    raise exception 'Invalid bill status.';
  end if;

  v_customer_type := trim(coalesce(p_bill->>'customer_type', ''));
  if v_customer_type not in ('', 'New', 'Old') then
    v_customer_type := '';
  end if;

  v_language := trim(coalesce(p_bill->>'preferred_language', ''));
  if v_language not in ('', 'Tamil', 'Telugu', 'Hindi', 'Malayalam', 'Kannada') then
    v_language := '';
  end if;

  v_phone := regexp_replace(coalesce(p_bill->>'customer_phone', ''), '[^0-9]', '', 'g');
  if length(v_phone) <> 10 then
    raise exception 'Phone number must be 10 digits.';
  end if;

  v_reg := upper(trim(coalesce(p_bill->>'vehicle_reg', '')));
  if v_reg = '' then
    raise exception 'Vehicle registration number is required.';
  end if;

  v_model := trim(coalesce(p_bill->>'vehicle_model', ''));
  if v_model = '' then
    raise exception 'Vehicle model is required.';
  end if;

  v_km := case when coalesce(trim(p_bill->>'km'), '') = '' then null else (p_bill->>'km')::integer end;
  v_date_received := coalesce(nullif(p_bill->>'date_received', '')::date, current_date);
  v_date_delivered := nullif(p_bill->>'date_delivered', '')::date;

  -- Check if editing existing bill by id
  v_bill_id := nullif(p_bill->>'id', '')::uuid;
  if v_bill_id is not null then
    select * into v_existing_bill from public.bills where id = v_bill_id;
  end if;

  -- Check idempotency by client_request_id when creating a new bill
  if v_existing_bill.id is null then
    select * into v_existing_bill from public.bills where client_request_id = v_client_request_id;
    if v_existing_bill.id is not null then
      select jsonb_agg(to_jsonb(bi) order by bi.sl_no)
      into v_saved_items
      from public.bill_items bi
      where bi.bill_id = v_existing_bill.id;

      return jsonb_build_object(
        'bill', to_jsonb(v_existing_bill),
        'items', coalesce(v_saved_items, '[]'::jsonb)
      );
    end if;
  end if;

  -- Recompute totals on the server from line items
  for v_item in select * from jsonb_array_elements(coalesce(p_items, '[]'::jsonb))
  loop
    v_part_name := trim(coalesce(v_item->>'particulars', ''));
    if v_part_name = '' then
      continue;
    end if;
    v_qty := greatest(0, coalesce(nullif(v_item->>'qty', '')::numeric, 0));
    v_rate := greatest(0, coalesce(nullif(v_item->>'rate', '')::numeric, 0));
    v_labour := greatest(0, coalesce(nullif(v_item->>'labour', '')::numeric, 0));
    v_amount := round(v_qty * v_rate, 2);
    v_parts_total := v_parts_total + v_amount;
    v_labour_total := v_labour_total + round(v_labour, 2);
  end loop;
  v_grand_total := v_parts_total + v_labour_total;

  -- Upsert customer by 10-digit phone
  insert into public.customers (name, phone, address, email, customer_type, preferred_language, updated_at)
  values (
    trim(coalesce(p_bill->>'customer_name', '')),
    v_phone,
    trim(coalesce(p_bill->>'customer_address', '')),
    trim(coalesce(p_bill->>'customer_email', '')),
    v_customer_type,
    v_language,
    now()
  )
  on conflict (phone) do update set
    name = excluded.name,
    address = case when excluded.address <> '' then excluded.address else public.customers.address end,
    email = case when excluded.email <> '' then excluded.email else public.customers.email end,
    customer_type = case when excluded.customer_type <> '' then excluded.customer_type else public.customers.customer_type end,
    preferred_language = case when excluded.preferred_language <> '' then excluded.preferred_language else public.customers.preferred_language end,
    updated_at = now()
  returning id into v_customer_id;

  -- Upsert vehicle by registration number
  insert into public.vehicles (customer_id, reg_no, model, last_km, updated_at)
  values (v_customer_id, v_reg, v_model, v_km, now())
  on conflict (reg_no) do update set
    customer_id = excluded.customer_id,
    model = excluded.model,
    last_km = coalesce(excluded.last_km, public.vehicles.last_km),
    updated_at = now()
  returning id into v_vehicle_id;

  if v_existing_bill.id is not null then
    -- Update existing bill (preserve bill_no)
    v_bill_id := v_existing_bill.id;
    v_bill_no := v_existing_bill.bill_no;

    update public.bills set
      bill_type = v_bill_type,
      status = v_status,
      customer_id = v_customer_id,
      vehicle_id = v_vehicle_id,
      customer_name = trim(coalesce(p_bill->>'customer_name', '')),
      customer_phone = v_phone,
      customer_address = trim(coalesce(p_bill->>'customer_address', '')),
      customer_email = trim(coalesce(p_bill->>'customer_email', '')),
      customer_type = v_customer_type,
      preferred_language = v_language,
      vehicle_reg = v_reg,
      vehicle_model = v_model,
      km = v_km,
      date_received = v_date_received,
      date_delivered = v_date_delivered,
      parts_total = v_parts_total,
      labour_total = v_labour_total,
      grand_total = v_grand_total,
      notes = trim(coalesce(p_bill->>'notes', '')),
      checkup_due = trim(coalesce(p_bill->>'checkup_due', '')),
      service_due = trim(coalesce(p_bill->>'service_due', '')),
      technician = trim(coalesce(p_bill->>'technician', '')),
      adviser = trim(coalesce(p_bill->>'adviser', '')),
      updated_at = now()
    where id = v_bill_id
    returning to_jsonb(bills.*) into v_saved_bill;

    delete from public.bill_items where bill_id = v_bill_id;
  else
    -- Generate next sequential bill number safely
    v_prefix := case when v_bill_type = 'Estimate' then 'EST' else 'HA' end;
    v_year := extract(year from v_date_received)::integer;

    insert into public.bill_counters (prefix, year, last_number)
    values (v_prefix, v_year, 1)
    on conflict (prefix, year) do update
      set last_number = public.bill_counters.last_number + 1
    returning last_number into v_next_num;

    v_bill_no := v_prefix || '-' || v_year::text || '-' || lpad(v_next_num::text, 4, '0');

    insert into public.bills (
      client_request_id, bill_no, bill_type, status,
      customer_id, vehicle_id,
      customer_name, customer_phone, customer_address, customer_email,
      customer_type, preferred_language,
      vehicle_reg, vehicle_model, km,
      date_received, date_delivered,
      parts_total, labour_total, grand_total,
      notes, checkup_due, service_due, technician, adviser,
      created_by
    )
    values (
      v_client_request_id, v_bill_no, v_bill_type, v_status,
      v_customer_id, v_vehicle_id,
      trim(coalesce(p_bill->>'customer_name', '')), v_phone,
      trim(coalesce(p_bill->>'customer_address', '')),
      trim(coalesce(p_bill->>'customer_email', '')),
      v_customer_type, v_language,
      v_reg, v_model, v_km,
      v_date_received, v_date_delivered,
      v_parts_total, v_labour_total, v_grand_total,
      trim(coalesce(p_bill->>'notes', '')),
      trim(coalesce(p_bill->>'checkup_due', '')),
      trim(coalesce(p_bill->>'service_due', '')),
      trim(coalesce(p_bill->>'technician', '')),
      trim(coalesce(p_bill->>'adviser', '')),
      auth.uid()
    )
    returning id, to_jsonb(bills.*) into v_bill_id, v_saved_bill;
  end if;

  -- Insert line items and remember new items / last rates in parts_catalog
  for v_item in select * from jsonb_array_elements(coalesce(p_items, '[]'::jsonb))
  loop
    v_part_name := trim(coalesce(v_item->>'particulars', ''));
    if v_part_name = '' then
      continue;
    end if;
    v_sl := v_sl + 1;
    v_qty := greatest(0, coalesce(nullif(v_item->>'qty', '')::numeric, 0));
    v_rate := greatest(0, coalesce(nullif(v_item->>'rate', '')::numeric, 0));
    v_labour := greatest(0, coalesce(nullif(v_item->>'labour', '')::numeric, 0));
    v_amount := round(v_qty * v_rate, 2);

    insert into public.bill_items (bill_id, sl_no, particulars, qty, rate, amount, labour)
    values (v_bill_id, v_sl, v_part_name, v_qty, v_rate, v_amount, round(v_labour, 2));

    v_norm_name := lower(regexp_replace(v_part_name, '\s+', ' ', 'g'));
    insert into public.parts_catalog (name, normalized_name, category, last_rate, updated_at)
    values (
      v_part_name,
      v_norm_name,
      case when v_rate > 0 then 'Part' else 'Work' end,
      case when v_rate > 0 then v_rate else null end,
      now()
    )
    on conflict (normalized_name) do update set
      last_rate = case when excluded.last_rate is not null then excluded.last_rate else public.parts_catalog.last_rate end,
      updated_at = now();
  end loop;

  select jsonb_agg(to_jsonb(bi) order by bi.sl_no)
  into v_saved_items
  from public.bill_items bi
  where bi.bill_id = v_bill_id;

  return jsonb_build_object(
    'bill', v_saved_bill,
    'items', coalesce(v_saved_items, '[]'::jsonb)
  );
end;
$$;

revoke all on function public.save_bill_with_items(jsonb, jsonb) from public;
grant execute on function public.save_bill_with_items(jsonb, jsonb) to authenticated;

-- =====================================================================
-- SEED STARTING PARTS LIST (35 ITEMS)
-- =====================================================================
insert into public.parts_catalog (name, normalized_name, category, last_rate)
values
  ('Engine Oil Shell 5W40 (per litre)', 'engine oil shell 5w40 (per litre)', 'Part', 1094),
  ('Oil Filter', 'oil filter', 'Part', 247),
  ('Air Filter', 'air filter', 'Part', 480),
  ('AC Filter', 'ac filter', 'Part', 400),
  ('Consumables', 'consumables', 'Part', 350),
  ('Brake Pads Valeo', 'brake pads valeo', 'Part', 1956),
  ('Brake Disc Bosch (each)', 'brake disc bosch (each)', 'Part', 1563),
  ('Wiper Blade', 'wiper blade', 'Part', 820),
  ('Brake Light Bulb', 'brake light bulb', 'Part', 80),
  ('Brake Oil', 'brake oil', 'Part', 350),
  ('Wiper Spray Motor', 'wiper spray motor', 'Part', 650),
  ('Battery Checkup', 'battery checkup', 'Work', null),
  ('Suspension Checkup', 'suspension checkup', 'Work', null),
  ('Brakes Inspection', 'brakes inspection', 'Work', null),
  ('Suspension Bushes Rubber Spray', 'suspension bushes rubber spray', 'Work', null),
  ('Engine Mounts Rubber Spray', 'engine mounts rubber spray', 'Work', null),
  ('Engine Room Cleaning', 'engine room cleaning', 'Work', null),
  ('All Lights Checkup', 'all lights checkup', 'Work', null),
  ('Black Smoke Checkup', 'black smoke checkup', 'Work', null),
  ('AC Performance Checkup', 'ac performance checkup', 'Work', null),
  ('All Doors Checkup', 'all doors checkup', 'Work', null),
  ('Power Window Lubrication', 'power window lubrication', 'Work', null),
  ('Washing', 'washing', 'Work', null),
  ('Front Shock Absorber', 'front shock absorber', 'Replacement', null),
  ('Rear Shock Absorber', 'rear shock absorber', 'Replacement', null),
  ('Mounting Pad', 'mounting pad', 'Replacement', null),
  ('Fuel Lid Opener', 'fuel lid opener', 'Replacement', null),
  ('Rear Wiper Blade', 'rear wiper blade', 'Replacement', null),
  ('Door Weather Strip', 'door weather strip', 'Replacement', null),
  ('Lower Arm', 'lower arm', 'Replacement', null),
  ('Link Rod', 'link rod', 'Replacement', null),
  ('Rear Shock Buffer', 'rear shock buffer', 'Replacement', null),
  ('Silencer Bush', 'silencer bush', 'Replacement', null),
  ('Engine Mounting', 'engine mounting', 'Replacement', null),
  ('Tyre', 'tyre', 'Replacement', null)
on conflict (normalized_name) do nothing;
