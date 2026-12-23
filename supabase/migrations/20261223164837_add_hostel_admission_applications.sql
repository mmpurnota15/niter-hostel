-- Hostel admission workflow: one applicant record per normalized University ID,
-- immutable submission revisions, private document storage, and atomic approval.

create table if not exists public.hostel_applications (
  application_id bigint generated always as identity primary key,
  university_id text not null unique,
  full_name text not null,
  email text not null,
  phone text not null,
  department text not null,
  batch text not null,
  guardian_name text not null,
  guardian_phone text not null,
  status text not null default 'pending'
    check (status in ('pending', 'in_review', 'needs_correction', 'rejected', 'approved_awaiting_room')),
  admin_note text,
  reviewed_by uuid references auth.users(id) on delete set null,
  reviewed_at timestamptz,
  student_id integer references public.students(student_id) on delete set null,
  latest_submission_id bigint,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint hostel_applications_university_id_normalized check (university_id = upper(btrim(university_id)))
);

create table if not exists public.hostel_application_submissions (
  submission_id bigint generated always as identity primary key,
  application_id bigint not null references public.hostel_applications(application_id) on delete cascade,
  revision_number integer not null check (revision_number > 0),
  submission_data jsonb not null,
  document_paths jsonb not null default '{}'::jsonb,
  submitted_at timestamptz not null default now(),
  unique (application_id, revision_number),
  constraint hostel_application_documents_object check (jsonb_typeof(document_paths) = 'object')
);

alter table public.hostel_applications
  add constraint hostel_applications_latest_submission_fk
  foreign key (latest_submission_id)
  references public.hostel_application_submissions(submission_id)
  on delete set null;

create index if not exists hostel_applications_status_created_idx
  on public.hostel_applications(status, created_at desc);
create index if not exists hostel_application_submissions_application_idx
  on public.hostel_application_submissions(application_id, revision_number desc);

alter table public.hostel_applications enable row level security;
alter table public.hostel_application_submissions enable row level security;

create policy hostel_applications_admin_select
  on public.hostel_applications for select to authenticated
  using ((select private.is_admin()));
create policy hostel_applications_admin_update
  on public.hostel_applications for update to authenticated
  using ((select private.is_admin()))
  with check ((select private.is_admin()));
create policy hostel_application_submissions_admin_select
  on public.hostel_application_submissions for select to authenticated
  using ((select private.is_admin()));

grant select, update on public.hostel_applications to authenticated;
grant select on public.hostel_application_submissions to authenticated;
grant all on public.hostel_applications, public.hostel_application_submissions to service_role;

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('admission-documents', 'admission-documents', false, 5242880, array['application/pdf', 'image/jpeg', 'image/png'])
on conflict (id) do update
set public = false,
    file_size_limit = excluded.file_size_limit,
    allowed_mime_types = excluded.allowed_mime_types;

create or replace function public.submit_hostel_application(
  p_university_id text,
  p_full_name text,
  p_email text,
  p_phone text,
  p_department text,
  p_batch text,
  p_guardian_name text,
  p_guardian_phone text,
  p_submission_data jsonb,
  p_document_paths jsonb
)
returns table (application_id bigint, revision_number integer)
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_application public.hostel_applications%rowtype;
  v_revision integer;
  v_submission_id bigint;
  v_university_id text := upper(btrim(p_university_id));
begin
  if v_university_id = '' then
    raise exception 'University ID is required.';
  end if;

  if exists (
    select 1 from public.students s
    where upper(btrim(s.university_id)) = v_university_id
  ) then
    raise exception 'A student record already exists for this University ID. Please contact the Warden.';
  end if;

  insert into public.hostel_applications (
    university_id, full_name, email, phone, department, batch, guardian_name, guardian_phone
  )
  values (
    v_university_id, btrim(p_full_name), lower(btrim(p_email)), btrim(p_phone),
    btrim(p_department), btrim(p_batch), btrim(p_guardian_name), btrim(p_guardian_phone)
  )
  on conflict (university_id) do nothing;

  select * into v_application
  from public.hostel_applications a
  where a.university_id = v_university_id
  for update;

  if v_application.status not in ('needs_correction', 'rejected')
     and v_application.latest_submission_id is not null then
    raise exception 'An application already exists for this University ID. Please check its status or contact the Warden.';
  end if;

  select coalesce(max(s.revision_number), 0) + 1 into v_revision
  from public.hostel_application_submissions s
  where s.application_id = v_application.application_id;

  update public.hostel_applications
  set full_name = btrim(p_full_name),
      email = lower(btrim(p_email)),
      phone = btrim(p_phone),
      department = btrim(p_department),
      batch = btrim(p_batch),
      guardian_name = btrim(p_guardian_name),
      guardian_phone = btrim(p_guardian_phone),
      status = 'pending',
      admin_note = null,
      reviewed_by = null,
      reviewed_at = null,
      student_id = null,
      updated_at = now()
  where hostel_applications.application_id = v_application.application_id;

  insert into public.hostel_application_submissions (
    application_id, revision_number, submission_data, document_paths
  )
  values (
    v_application.application_id, v_revision, p_submission_data, coalesce(p_document_paths, '{}'::jsonb)
  )
  returning submission_id into v_submission_id;

  update public.hostel_applications
  set latest_submission_id = v_submission_id
  where hostel_applications.application_id = v_application.application_id;

  return query select v_application.application_id, v_revision;
end;
$$;

create or replace function public.approve_hostel_application(
  p_application_id bigint,
  p_reviewed_by uuid
)
returns integer
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_application public.hostel_applications%rowtype;
  v_student_id integer;
begin
  select * into v_application
  from public.hostel_applications a
  where a.application_id = p_application_id
  for update;

  if not found then
    raise exception 'Application not found.';
  end if;

  if v_application.status = 'approved_awaiting_room' and v_application.student_id is not null then
    return v_application.student_id;
  end if;

  if v_application.status not in ('pending', 'in_review') then
    raise exception 'Only pending or in-review applications can be approved.';
  end if;

  if exists (
    select 1 from public.students s
    where upper(btrim(s.university_id)) = v_application.university_id
  ) then
    raise exception 'A student record already exists for this University ID. Review the existing student before approving.';
  end if;

  insert into public.students (
    university_id, full_name, email, phone, guardian_name, guardian_phone, department, batch
  )
  values (
    v_application.university_id, v_application.full_name, v_application.email,
    v_application.phone, v_application.guardian_name, v_application.guardian_phone,
    v_application.department, v_application.batch
  )
  returning student_id into v_student_id;

  update public.hostel_applications
  set status = 'approved_awaiting_room',
      student_id = v_student_id,
      reviewed_by = p_reviewed_by,
      reviewed_at = now(),
      updated_at = now()
  where application_id = p_application_id;

  return v_student_id;
end;
$$;

revoke all on function public.submit_hostel_application(text, text, text, text, text, text, text, text, jsonb, jsonb) from public, anon, authenticated;
grant execute on function public.submit_hostel_application(text, text, text, text, text, text, text, text, jsonb, jsonb) to service_role;
revoke all on function public.approve_hostel_application(bigint, uuid) from public, anon, authenticated;
grant execute on function public.approve_hostel_application(bigint, uuid) to service_role;
