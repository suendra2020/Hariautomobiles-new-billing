-- =====================================================================
-- MIGRATION: Add optional Customer Type (New/Old) and Preferred Language
-- Run once in Supabase Dashboard -> SQL Editor (safe, keeps all data).
-- =====================================================================

alter table public.customers
  add column if not exists customer_type text not null default ''
    check (customer_type in ('', 'New', 'Old'));

alter table public.customers
  add column if not exists preferred_language text not null default ''
    check (preferred_language in ('', 'Tamil', 'Telugu', 'Hindi', 'Malayalam', 'Kannada'));

alter table public.bills
  add column if not exists customer_type text not null default ''
    check (customer_type in ('', 'New', 'Old'));

alter table public.bills
  add column if not exists preferred_language text not null default ''
    check (preferred_language in ('', 'Tamil', 'Telugu', 'Hindi', 'Malayalam', 'Kannada'));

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

  v_bill_id := nullif(p_bill->>'id', '')::uuid;
  if v_bill_id is not null then
    select * into v_existing_bill from public.bills where id = v_bill_id;
  end if;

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

  insert into public.vehicles (customer_id, reg_no, model, last_km, updated_at)
  values (v_customer_id, v_reg, v_model, v_km, now())
  on conflict (reg_no) do update set
    customer_id = excluded.customer_id,
    model = excluded.model,
    last_km = coalesce(excluded.last_km, public.vehicles.last_km),
    updated_at = now()
  returning id into v_vehicle_id;

  if v_existing_bill.id is not null then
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
