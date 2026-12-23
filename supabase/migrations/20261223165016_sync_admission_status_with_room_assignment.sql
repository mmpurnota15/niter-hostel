-- Keep the application lifecycle synchronized with the student's room assignment.
alter table public.hostel_applications
  drop constraint if exists hostel_applications_status_check;
alter table public.hostel_applications
  add constraint hostel_applications_status_check
  check (status in ('pending', 'in_review', 'needs_correction', 'rejected', 'approved_awaiting_room', 'admitted'));

create or replace function private.sync_hostel_application_room_status()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if new.room_id is not distinct from old.room_id then
    return new;
  end if;

  update public.hostel_applications
  set status = case when new.room_id is null then 'approved_awaiting_room' else 'admitted' end,
      updated_at = now()
  where student_id = new.student_id
    and status in ('approved_awaiting_room', 'admitted');

  return new;
end;
$$;

drop trigger if exists sync_hostel_application_room_status on public.students;
create trigger sync_hostel_application_room_status
after update of room_id on public.students
for each row execute function private.sync_hostel_application_room_status();
