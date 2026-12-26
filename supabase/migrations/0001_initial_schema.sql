-- THE INTELLECT COACHING CENTRE
-- Run this migration in the Supabase SQL editor. Never put service_role keys in the browser.
create extension if not exists pgcrypto;

create type public.app_role as enum ('student','teacher','admin');
create type public.record_status as enum ('pending','approved','rejected');
create type public.payment_status as enum ('pending','confirmed','rejected');

create table public.profiles (
 id uuid primary key references auth.users(id) on delete cascade,
 full_name text not null,
 email text,
 phone text,
 role public.app_role not null default 'student',
 created_at timestamptz not null default now(),
 updated_at timestamptz not null default now()
);
create table public.students (
 id uuid primary key default gen_random_uuid(),
 profile_id uuid unique references public.profiles(id) on delete set null,
 full_name text not null,
 phone text not null,
 programme_name text,
 status public.record_status not null default 'pending',
 created_at timestamptz not null default now()
);
create table public.teachers (
 id uuid primary key default gen_random_uuid(),
 profile_id uuid unique not null references public.profiles(id) on delete cascade,
 speciality text,
 created_at timestamptz not null default now()
);
create table public.programmes (
 id uuid primary key default gen_random_uuid(),
 name text not null unique,
 slug text not null unique,
 description text not null default '',
 active boolean not null default true,
 created_at timestamptz not null default now()
);
create table public.registrations (
 id uuid primary key default gen_random_uuid(),
 registration_ref text not null unique,
 profile_id uuid references public.profiles(id) on delete set null,
 full_name text not null,
 phone text not null,
 email text,
 gender text not null,
 programme_name text not null,
 previous_level text not null,
 guardian_name text,
 guardian_phone text,
 status public.record_status not null default 'pending',
 reviewed_by uuid references public.profiles(id),
 reviewed_at timestamptz,
 created_at timestamptz not null default now()
);
create table public.teacher_programmes (
 teacher_id uuid not null references public.teachers(id) on delete cascade,
 programme_id uuid not null references public.programmes(id) on delete cascade,
 primary key(teacher_id,programme_id)
);
create table public.student_programmes (
 student_id uuid not null references public.students(id) on delete cascade,
 programme_id uuid not null references public.programmes(id) on delete cascade,
 assigned_at timestamptz not null default now(),
 primary key(student_id,programme_id)
);
create table public.academic_sessions (
 id uuid primary key default gen_random_uuid(),
 name text not null unique,
 starts_on date,
 ends_on date,
 active boolean not null default false
);
create table public.payments (
 id uuid primary key default gen_random_uuid(),
 student_id uuid references public.students(id) on delete set null,
 profile_id uuid references public.profiles(id) on delete set null,
 amount numeric(12,2) not null check(amount > 0),
 currency text not null default 'NGN',
 description text not null,
 method text not null check(method in ('whatsapp_arrangement','in_person')),
 status public.payment_status not null default 'pending',
 reference text not null unique default ('PAY-' || upper(substr(gen_random_uuid()::text,1,10))),
 verified_by uuid references public.profiles(id),
 verified_at timestamptz,
 created_at timestamptz not null default now()
);
create table public.receipts (
 id uuid primary key default gen_random_uuid(),
 payment_id uuid not null unique references public.payments(id) on delete cascade,
 receipt_number text not null unique,
 issued_at timestamptz not null default now()
);
create table public.announcements (
 id uuid primary key default gen_random_uuid(),
 title text not null,
 body text not null,
 audience text not null default 'all' check(audience in ('all','students','teachers')),
 published boolean not null default false,
 created_by uuid references public.profiles(id),
 created_at timestamptz not null default now()
);
create table public.learning_materials (
 id uuid primary key default gen_random_uuid(),
 title text not null,
 description text,
 programme_id uuid references public.programmes(id) on delete set null,
 programme_name text,
 storage_path text not null,
 uploaded_by uuid references public.profiles(id),
 published boolean not null default false,
 created_at timestamptz not null default now()
);
create table public.results (
 id uuid primary key default gen_random_uuid(),
 student_id uuid not null references public.students(id) on delete cascade,
 programme_id uuid references public.programmes(id),
 subject text not null,
 score numeric(5,2) not null check(score between 0 and 100),
 term text,
 published boolean not null default false,
 created_by uuid references public.profiles(id),
 created_at timestamptz not null default now()
);

create index registrations_phone_idx on public.registrations(phone);
create index registrations_status_idx on public.registrations(status);
create index payments_profile_idx on public.payments(profile_id);
create index payments_status_idx on public.payments(status);
create index materials_programme_idx on public.learning_materials(programme_id);
create index results_student_idx on public.results(student_id);

create or replace function public.current_role()
returns public.app_role language sql stable security definer set search_path=public
as $$ select role from public.profiles where id=auth.uid() $$;
create or replace function public.is_admin()
returns boolean language sql stable security definer set search_path=public
as $$ select coalesce(public.current_role()='admin',false) $$;
create or replace function public.is_teacher()
returns boolean language sql stable security definer set search_path=public
as $$ select coalesce(public.current_role()='teacher',false) $$;

-- Profile creation is tied to a verified Supabase Auth identity.
create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path=public
as $$
begin
 insert into public.profiles(id,full_name,email)
 values(new.id,coalesce(new.raw_user_meta_data->>'full_name','New student'),new.email);
 return new;
end;
$$;
create trigger on_auth_user_created after insert on auth.users
for each row execute procedure public.handle_new_user();

alter table public.profiles enable row level security;
alter table public.students enable row level security;
alter table public.teachers enable row level security;
alter table public.programmes enable row level security;
alter table public.registrations enable row level security;
alter table public.teacher_programmes enable row level security;
alter table public.student_programmes enable row level security;
alter table public.academic_sessions enable row level security;
alter table public.payments enable row level security;
alter table public.receipts enable row level security;
alter table public.announcements enable row level security;
alter table public.learning_materials enable row level security;
alter table public.results enable row level security;

create policy "profiles read own or admin" on public.profiles for select using(id=auth.uid() or public.is_admin());
create policy "profiles update own limited" on public.profiles for update using(id=auth.uid() or public.is_admin()) with check(id=auth.uid() or public.is_admin());
create policy "admin manages profiles" on public.profiles for all using(public.is_admin()) with check(public.is_admin());
create policy "students read own or staff" on public.students for select using(profile_id=auth.uid() or public.is_admin() or public.is_teacher());
create policy "admin manages students" on public.students for all using(public.is_admin()) with check(public.is_admin());
create policy "teachers read own or admin" on public.teachers for select using(profile_id=auth.uid() or public.is_admin());
create policy "admin manages teachers" on public.teachers for all using(public.is_admin()) with check(public.is_admin());
create policy "active programmes visible" on public.programmes for select using(active or public.is_admin() or public.is_teacher());
create policy "admin manages programmes" on public.programmes for all using(public.is_admin()) with check(public.is_admin());
-- Public registration is deliberately limited to INSERT. Anonymous visitors cannot read registrations.
create policy "public may submit registration" on public.registrations for insert with check(status='pending' and profile_id is null);
create policy "student reads own registrations" on public.registrations for select using(profile_id=auth.uid() or public.is_admin());
create policy "admin manages registrations" on public.registrations for all using(public.is_admin()) with check(public.is_admin());
create policy "staff view assignments" on public.teacher_programmes for select using(public.is_admin() or exists(select 1 from public.teachers t where t.id=teacher_id and t.profile_id=auth.uid()));
create policy "admin manages teacher assignments" on public.teacher_programmes for all using(public.is_admin()) with check(public.is_admin());
create policy "students view own assignments" on public.student_programmes for select using(public.is_admin() or exists(select 1 from public.students s where s.id=student_id and s.profile_id=auth.uid()));
create policy "admin manages student assignments" on public.student_programmes for all using(public.is_admin()) with check(public.is_admin());
create policy "sessions visible" on public.academic_sessions for select using(true);
create policy "admin manages sessions" on public.academic_sessions for all using(public.is_admin()) with check(public.is_admin());
create policy "payments own or admin" on public.payments for select using(profile_id=auth.uid() or public.is_admin());
create policy "students submit own pending payment" on public.payments for insert with check(profile_id=auth.uid() and status='pending');
create policy "admin verifies payments" on public.payments for update using(public.is_admin()) with check(public.is_admin());
create policy "receipts own or admin" on public.receipts for select using(public.is_admin() or exists(select 1 from public.payments p where p.id=payment_id and p.profile_id=auth.uid()));
create policy "admin issues receipts" on public.receipts for insert with check(public.is_admin());
create policy "published announcements visible" on public.announcements for select using(published or public.is_admin() or public.is_teacher());
create policy "admin manages announcements" on public.announcements for all using(public.is_admin()) with check(public.is_admin());
create policy "published materials visible" on public.learning_materials for select using(published or uploaded_by=auth.uid() or public.is_admin() or public.is_teacher());
create policy "staff adds materials" on public.learning_materials for insert with check(public.is_admin() or (public.is_teacher() and uploaded_by=auth.uid()));
create policy "staff manages own materials" on public.learning_materials for update using(public.is_admin() or (public.is_teacher() and uploaded_by=auth.uid())) with check(public.is_admin() or (public.is_teacher() and uploaded_by=auth.uid()));
create policy "results published to owner" on public.results for select using(public.is_admin() or (published and exists(select 1 from public.students s where s.id=student_id and s.profile_id=auth.uid())) or public.is_teacher());
create policy "staff create results" on public.results for insert with check(public.is_admin() or public.is_teacher());
create policy "admin manages results" on public.results for all using(public.is_admin()) with check(public.is_admin());

insert into public.programmes(name,slug,description) values
('JAMB Preparation','jamb-preparation','Focused preparation for the Joint Admissions and Matriculation Board examination.'),
('WAEC Preparation','waec-preparation','Structured preparation for the West African Senior School Certificate Examination.'),
('NECO Preparation','neco-preparation','Guided learning and revision for NECO examinations.'),
('Post-UTME Preparation','post-utme-preparation','Preparation for post-UTME screening exercises.'),
('Ordinary Secondary School Lessons','secondary-school-lessons','Support for secondary-school subjects and foundational learning.')
on conflict(slug) do nothing;

-- IMPORTANT: Bootstrap the first admin manually after creating its Auth user:
-- update public.profiles set role='admin' where email='YOUR_ADMIN_EMAIL';
-- Never allow public signup to choose its own role.
