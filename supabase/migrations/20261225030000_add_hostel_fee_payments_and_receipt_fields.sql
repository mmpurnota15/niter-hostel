-- Payment history and receipts: separate hostel fees from meal-credit payments.
-- Apply this migration before enabling the new payment screens.

alter table public.meal_payments
  add column if not exists payment_method text not null default 'Cash'
    check (payment_method in ('Cash', 'Bank Transfer', 'bKash', 'Nagad', 'Other')),
  add column if not exists transaction_reference text;

create table if not exists public.hostel_fee_payments (
  payment_id bigint generated always as identity primary key,
  receipt_number text generated always as ('HFP-' || lpad(payment_id::text, 8, '0')) stored unique,
  student_id integer not null references public.students(student_id) on delete restrict,
  fee_category text not null check (fee_category in ('Hostel Rent', 'Security Deposit', 'Utility', 'Other')),
  description text not null check (char_length(btrim(description)) between 3 and 250),
  amount_paid numeric(10,2) not null check (amount_paid > 0),
  payment_method text not null check (payment_method in ('Cash', 'Bank Transfer', 'bKash', 'Nagad', 'Other')),
  transaction_reference text,
  paid_at timestamptz not null default now(),
  recorded_by uuid not null references auth.users(id),
  notes text,
  created_at timestamptz not null default now()
);

create index if not exists hostel_fee_payments_student_paid_at_idx
  on public.hostel_fee_payments(student_id, paid_at desc);
create index if not exists hostel_fee_payments_paid_at_idx
  on public.hostel_fee_payments(paid_at desc);
create index if not exists hostel_fee_payments_category_idx
  on public.hostel_fee_payments(fee_category);

alter table public.hostel_fee_payments enable row level security;
grant select on public.hostel_fee_payments to authenticated;
grant usage, select on sequence public.hostel_fee_payments_payment_id_seq to authenticated;

drop policy if exists "Admins and students view own hostel fee payments" on public.hostel_fee_payments;
create policy "Admins and students view own hostel fee payments"
  on public.hostel_fee_payments for select to authenticated
  using (
    private.is_admin()
    or (
      private.current_app_role() = 'student'
      and exists (
        select 1 from public.students s
        where s.student_id = hostel_fee_payments.student_id
          and s.university_id = private.current_login_identifier()
      )
    )
  );

create or replace function public.admin_record_hostel_fee_payment(
  p_student_id integer,
  p_fee_category text,
  p_description text,
  p_amount_paid numeric,
  p_payment_method text,
  p_transaction_reference text default null,
  p_notes text default null
)
returns bigint
language plpgsql
security definer
set search_path = ''
as $function$
declare
  v_payment_id bigint;
begin
  if auth.uid() is null or not private.is_admin() then
    raise exception 'NOT_AUTHORIZED';
  end if;

  if p_student_id is null or p_student_id < 1
     or p_fee_category not in ('Hostel Rent', 'Security Deposit', 'Utility', 'Other')
     or p_description is null or char_length(btrim(p_description)) not between 3 and 250
     or p_amount_paid is null or p_amount_paid <= 0
     or p_payment_method not in ('Cash', 'Bank Transfer', 'bKash', 'Nagad', 'Other') then
    raise exception 'INVALID_HOSTEL_FEE_PAYMENT';
  end if;

  if not exists (select 1 from public.students where student_id = p_student_id) then
    raise exception 'STUDENT_NOT_FOUND';
  end if;

  insert into public.hostel_fee_payments (
    student_id, fee_category, description, amount_paid, payment_method,
    transaction_reference, recorded_by, notes
  ) values (
    p_student_id, p_fee_category, btrim(p_description), p_amount_paid, p_payment_method,
    nullif(btrim(coalesce(p_transaction_reference, '')), ''), auth.uid(),
    nullif(btrim(coalesce(p_notes, '')), '')
  )
  returning payment_id into v_payment_id;

  return v_payment_id;
end;
$function$;

revoke all on function public.admin_record_hostel_fee_payment(integer, text, text, numeric, text, text, text) from public;
grant execute on function public.admin_record_hostel_fee_payment(integer, text, text, numeric, text, text, text) to authenticated;

create or replace function public.admin_record_meal_payment_with_method(
  p_student_id integer,
  p_covered_month date,
  p_amount_paid numeric,
  p_payment_method text,
  p_transaction_reference text default null
)
returns bigint
language plpgsql
security definer
set search_path = ''
as $function$
declare
  v_fee numeric(10,2);
  v_carry_months integer;
  v_month_start date;
  v_credit_count integer;
  v_expires_on date;
  v_payment_id bigint;
begin
  if auth.uid() is null or not private.is_admin() then
    raise exception 'NOT_AUTHORIZED';
  end if;
  if p_student_id is null or p_student_id < 1
     or p_covered_month is null
     or p_covered_month <> date_trunc('month', p_covered_month)::date
     or p_amount_paid is null or p_amount_paid <= 0
     or p_payment_method not in ('Cash', 'Bank Transfer', 'bKash', 'Nagad', 'Other') then
    raise exception 'INVALID_PAYMENT';
  end if;

  select monthly_fee, carry_forward_months into v_fee, v_carry_months
  from public.meal_payment_settings where settings_id = true for share;

  if v_fee is null then raise exception 'MEAL_FEE_NOT_CONFIGURED'; end if;
  if p_amount_paid <> v_fee then raise exception 'FULL_MONTHLY_FEE_REQUIRED'; end if;
  if not exists (select 1 from public.students where student_id = p_student_id) then
    raise exception 'STUDENT_NOT_FOUND';
  end if;

  v_month_start := p_covered_month;
  v_credit_count := extract(day from (v_month_start + interval '1 month - 1 day'))::integer * 2;
  v_expires_on := (v_month_start + make_interval(months => v_carry_months + 1) - interval '1 day')::date;

  insert into public.meal_payments (
    student_id, covered_month, amount_paid, credits_granted, credits_remaining,
    recorded_by, expires_on, payment_method, transaction_reference
  ) values (
    p_student_id, v_month_start, p_amount_paid, v_credit_count, v_credit_count,
    auth.uid(), v_expires_on, p_payment_method,
    nullif(btrim(coalesce(p_transaction_reference, '')), '')
  )
  returning payment_id into v_payment_id;

  return v_payment_id;
exception
  when unique_violation then
    raise exception 'PAYMENT_ALREADY_RECORDED_FOR_MONTH';
end;
$function$;

revoke all on function public.admin_record_meal_payment_with_method(integer, date, numeric, text, text) from public;
grant execute on function public.admin_record_meal_payment_with_method(integer, date, numeric, text, text) to authenticated;
