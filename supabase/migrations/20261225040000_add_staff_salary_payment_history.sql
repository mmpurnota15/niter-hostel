-- Staff salary payment history and private staff receipt access.
create table if not exists public.staff_salary_payments (
  payment_id bigint generated always as identity primary key,
  receipt_number text generated always as ('SAL-' || lpad(payment_id::text, 8, '0')) stored unique,
  staff_id integer not null references public.staff(staff_id) on delete restrict,
  salary_month date not null check (salary_month = date_trunc('month', salary_month)::date),
  amount_paid numeric(10,2) not null check (amount_paid > 0),
  paid_at timestamptz not null default now(),
  payment_method text not null check (payment_method in ('Cash', 'Bank Transfer', 'bKash', 'Nagad', 'Other')),
  transaction_reference text,
  notes text,
  recorded_by uuid not null references auth.users(id),
  created_at timestamptz not null default now(),
  unique (staff_id, salary_month)
);
create index if not exists staff_salary_payments_staff_paid_at_idx
  on public.staff_salary_payments(staff_id, paid_at desc);
create index if not exists staff_salary_payments_month_idx
  on public.staff_salary_payments(salary_month desc);
alter table public.staff_salary_payments enable row level security;
grant select on public.staff_salary_payments to authenticated;
drop policy if exists "Admins and staff view salary payment history" on public.staff_salary_payments;
create policy "Admins and staff view salary payment history"
  on public.staff_salary_payments for select to authenticated
  using (
    private.is_admin()
    or (
      private.current_app_role() = 'staff'
      and exists (
        select 1 from public.staff s
        where s.staff_id = staff_salary_payments.staff_id
          and s.staff_code = private.current_login_identifier()
      )
    )
  );
create or replace function public.admin_record_staff_salary_payment(
  p_staff_id integer,
  p_salary_month date,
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
  if p_staff_id is null or p_staff_id < 1
     or p_salary_month is null
     or p_salary_month <> date_trunc('month', p_salary_month)::date
     or p_amount_paid is null or p_amount_paid <= 0
     or p_payment_method not in ('Cash', 'Bank Transfer', 'bKash', 'Nagad', 'Other') then
    raise exception 'INVALID_SALARY_PAYMENT';
  end if;
  if not exists (select 1 from public.staff where staff_id = p_staff_id) then
    raise exception 'STAFF_NOT_FOUND';
  end if;
  insert into public.staff_salary_payments (
    staff_id, salary_month, amount_paid, payment_method,
    transaction_reference, notes, recorded_by
  ) values (
    p_staff_id, p_salary_month, p_amount_paid, p_payment_method,
    nullif(btrim(coalesce(p_transaction_reference, '')), ''),
    nullif(btrim(coalesce(p_notes, '')), ''), auth.uid()
  ) returning payment_id into v_payment_id;
  return v_payment_id;
exception
  when unique_violation then
    raise exception 'SALARY_ALREADY_RECORDED_FOR_MONTH';
end;
$function$;
revoke all on function public.admin_record_staff_salary_payment(integer, date, numeric, text, text, text) from public, anon;
grant execute on function public.admin_record_staff_salary_payment(integer, date, numeric, text, text, text) to authenticated;
