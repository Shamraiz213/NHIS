-- Run this AFTER schema.sql in Supabase SQL Editor.
-- Security hardening for NHIS. Safe to re-run.
create or replace function public.enforce_nhis_profile_roles()
returns trigger language plpgsql security definer set search_path=public as $$
declare admin_one text; admin_two text;
begin
  select lower(super_admin_email_1), lower(super_admin_email_2)
    into admin_one, admin_two from public.school_settings where id=true;
  if new.role='super_admin' and lower(new.email) not in (admin_one,admin_two) then
    raise exception 'Only the two configured school administrator emails may be super admins';
  end if;
  if lower(new.email) in (admin_one,admin_two) then
    new.role := 'super_admin';
    new.status := 'active';
  end if;
  return new;
end $$;

drop trigger if exists enforce_nhis_profile_roles on public.profiles;
create trigger enforce_nhis_profile_roles
before insert or update of email, role, status on public.profiles
for each row execute function public.enforce_nhis_profile_roles();

drop policy if exists "teacher read assigned students" on public.students;
create policy "teacher read assigned students" on public.students
for select to authenticated
using (
  exists (
    select 1 from public.teacher_assignments a
    where a.teacher_id=auth.uid() and a.class_id=students.class_id
  )
);

drop policy if exists "teacher add reports" on public.student_reports;
create policy "teacher add reports" on public.student_reports
for insert to authenticated
with check (
  teacher_id=auth.uid()
  and public.current_role()='teacher'
  and exists (
    select 1 from public.students s
    join public.teacher_assignments a on a.class_id=s.class_id
    where s.id=student_id and a.teacher_id=auth.uid()
  )
);

drop policy if exists "parent complaint create" on public.complaints;
create policy "parent complaint create" on public.complaints
for insert to authenticated
with check (
  parent_id=auth.uid()
  and (student_id is null or exists (
    select 1 from public.students s
    where s.id=student_id and s.parent_user_id=auth.uid()
  ))
);

-- Parent links must be assigned by a school administrator after identity verification.
-- The parent_user_id column is already protected by the admin-only students update policy.
