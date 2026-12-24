-- Keep an immutable audit trail whenever a student's room assignment changes.

create table if not exists public.room_allocation_history (
  history_id bigint generated always as identity primary key,
  student_id integer references public.students(student_id) on delete set null,
  student_name text not null,
  university_id text not null,
  previous_room_id integer references public.rooms(room_id) on delete set null,
  previous_room_number text,
  new_room_id integer references public.rooms(room_id) on delete set null,
  new_room_number text,
  changed_at timestamptz not null default now(),
  changed_by uuid references auth.users(id) on delete set null
);

create index if not exists room_allocation_history_changed_at_idx
  on public.room_allocation_history(changed_at desc);
create index if not exists room_allocation_history_student_idx
  on public.room_allocation_history(student_id, changed_at desc);
create index if not exists room_allocation_history_university_idx
  on public.room_allocation_history(university_id, changed_at desc);

alter table public.room_allocation_history enable row level security;

create policy room_allocation_history_admin_select
  on public.room_allocation_history for select to authenticated
  using ((select private.is_admin()));

grant select on public.room_allocation_history to authenticated;
grant all on public.room_allocation_history to service_role;

create or replace function public.log_student_room_allocation_change()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_previous_room_number text;
  v_new_room_number text;
begin
  if old.room_id is not distinct from new.room_id then
    return new;
  end if;

  if old.room_id is not null then
    select r.room_number into v_previous_room_number
    from public.rooms r
    where r.room_id = old.room_id;
  end if;

  if new.room_id is not null then
    select r.room_number into v_new_room_number
    from public.rooms r
    where r.room_id = new.room_id;
  end if;

  insert into public.room_allocation_history (
    student_id,
    student_name,
    university_id,
    previous_room_id,
    previous_room_number,
    new_room_id,
    new_room_number,
    changed_by
  )
  values (
    new.student_id,
    new.full_name,
    new.university_id,
    old.room_id,
    v_previous_room_number,
    new.room_id,
    v_new_room_number,
    auth.uid()
  );

  return new;
end;
$$;

drop trigger if exists students_room_allocation_history on public.students;

create trigger students_room_allocation_history
after update of room_id on public.students
for each row
when (old.room_id is distinct from new.room_id)
execute function public.log_student_room_allocation_change();
