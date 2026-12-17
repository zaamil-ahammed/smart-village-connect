export const SUPABASE_SQL_SCHEMA = `-- Smart Village Connect — Complete PostgreSQL & RLS Schema (Build Plan + Final DFD + ER Diagram)
-- Run this script in your External Supabase SQL Editor.

create extension if not exists "pgcrypto";

-- 1. Profiles, Villages & Village Requests
create table if not exists public.villages (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  slug text not null unique,
  district text not null,
  description text default '',
  settings jsonb default '{}'::jsonb,
  created_by uuid references auth.users(id),
  created_at timestamptz not null default now()
);

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text not null,
  full_name text not null,
  role text not null check (role in ('platform_admin', 'village_admin', 'resident', 'service_provider')),
  village_id uuid references public.villages(id) on delete set null,
  is_suspended boolean not null default false,
  created_at timestamptz not null default now()
);

create table if not exists public.village_requests (
  id uuid primary key default gen_random_uuid(),
  village_name text not null,
  district text not null,
  requester_name text not null,
  requester_contact text not null,
  reason text default '',
  status text not null default 'Pending' check (status in ('Pending', 'Approved', 'Declined')),
  created_at timestamptz not null default now()
);

-- Helper functions for RLS policies
create or replace function public.current_user_role()
returns text language sql stable security definer as $$
  select case when is_suspended then 'suspended' else role end from public.profiles where id = auth.uid();
$$;

create or replace function public.current_user_village_id()
returns uuid language sql stable security definer as $$
  select village_id from public.profiles where id = auth.uid();
$$;

-- 2. Website Builder
create table if not exists public.village_settings (
  village_id uuid primary key references public.villages(id) on delete cascade,
  template_id text not null default 'civic-heritage',
  primary_color text not null default '#14532D',
  logo_url text default '',
  homepage_sections jsonb not null default '{"showHero":true,"showAnnouncements":true,"showQuickContacts":true,"heroTagline":"","quickContacts":[]}'::jsonb,
  is_published boolean not null default false
);

-- 3. Core Modules + Shops ISA Subcategories
create table if not exists public.bus_routes (
  id uuid primary key default gen_random_uuid(),
  village_id uuid not null references public.villages(id) on delete cascade,
  route text not null,
  stop text not null,
  schedule text not null,
  status text not null default 'pending' check (status in ('pending', 'approved', 'unpublished'))
);

create table if not exists public.workers (
  id uuid primary key default gen_random_uuid(),
  village_id uuid not null references public.villages(id) on delete cascade,
  user_id uuid references auth.users(id) on delete set null,
  name text not null,
  service text not null,
  contact text not null,
  publication_status text not null default 'pending' check (publication_status in ('pending', 'approved', 'unpublished'))
);

create table if not exists public.announcements (
  id uuid primary key default gen_random_uuid(),
  village_id uuid not null references public.villages(id) on delete cascade,
  title text not null,
  content text not null,
  image_url text default '',
  published_at timestamptz not null default now(),
  status text not null default 'pending' check (status in ('pending', 'approved', 'unpublished'))
);

create table if not exists public.job_vacancies (
  id uuid primary key default gen_random_uuid(),
  village_id uuid not null references public.villages(id) on delete cascade,
  title text not null,
  employer text not null,
  description text not null default '',
  closing_date date not null,
  status text not null default 'pending' check (status in ('pending', 'approved', 'unpublished'))
);

create table if not exists public.blood_donors (
  id uuid primary key default gen_random_uuid(),
  village_id uuid not null references public.villages(id) on delete cascade,
  user_id uuid references auth.users(id) on delete set null,
  name text not null,
  blood_group text not null,
  location text not null,
  phone text not null,
  availability boolean not null default true,
  consent_settings boolean not null default false,
  status text not null default 'pending' check (status in ('pending', 'approved', 'unpublished'))
);

create table if not exists public.shop_categories (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  name text not null,
  detail_label text not null default 'Shop Details & Hours',
  created_at timestamptz not null default now()
);

create table if not exists public.shops (
  id uuid primary key default gen_random_uuid(),
  village_id uuid not null references public.villages(id) on delete cascade,
  shop_name text not null,
  category text not null,
  contacts text not null,
  location text not null,
  subcategory_details text default '',
  status text not null default 'pending' check (status in ('pending', 'approved', 'unpublished'))
);

-- ER Diagram ISA Specialization Tables
create table if not exists public.hotel (
  shop_id uuid primary key references public.shops(id) on delete cascade
);
create table if not exists public.chicken_stall (
  shop_id uuid primary key references public.shops(id) on delete cascade
);
create table if not exists public.grocery_store (
  shop_id uuid primary key references public.shops(id) on delete cascade
);
create table if not exists public.medical_shop (
  shop_id uuid primary key references public.shops(id) on delete cascade
);

-- 4. Dynamic Workflows + Cross-Village Emergency Blood Support
create table if not exists public.community_issues (
  id uuid primary key default gen_random_uuid(),
  village_id uuid not null references public.villages(id) on delete cascade,
  resident_id uuid not null references auth.users(id) on delete cascade,
  resident_name text not null default '',
  title text not null,
  category text not null default 'Road',
  description text not null,
  status text not null default 'Submitted' check (status in ('Submitted', 'In Progress', 'Resolved')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.blood_requests (
  id uuid primary key default gen_random_uuid(),
  village_id uuid not null references public.villages(id) on delete cascade,
  requester_id uuid not null references auth.users(id) on delete cascade,
  requester_name text not null default '',
  blood_group text not null,
  urgency text not null default 'Normal' check (urgency in ('Normal', 'Urgent', 'Critical')),
  notes text default '',
  status text not null default 'Open' check (status in ('Open', 'Matched', 'Fulfilled')),
  is_emergency boolean not null default false,
  emergency_status text not null default 'None' check (emergency_status in ('None', 'Pending Review', 'Approved', 'Rejected')),
  shared_donor_ids jsonb not null default '[]'::jsonb,
  donor_responses jsonb not null default '[]'::jsonb,
  created_at timestamptz not null default now()
);

create table if not exists public.job_applications (
  id uuid primary key default gen_random_uuid(),
  vacancy_id uuid not null references public.job_vacancies(id) on delete cascade,
  village_id uuid not null references public.villages(id) on delete cascade,
  applicant_id uuid not null references auth.users(id) on delete cascade,
  applicant_name text not null default '',
  resume_url text default '',
  cover_note text default '',
  status text not null default 'Applied' check (status in ('Applied', 'Shortlisted', 'Selected', 'Rejected')),
  applied_at timestamptz not null default now()
);

create table if not exists public.service_bookings (
  id uuid primary key default gen_random_uuid(),
  village_id uuid not null references public.villages(id) on delete cascade,
  resident_id uuid not null references auth.users(id) on delete cascade,
  resident_name text not null default '',
  provider_id uuid not null references public.workers(id) on delete cascade,
  provider_name text not null default '',
  service text not null,
  requested_time text not null,
  notes text default '',
  status text not null default 'Requested' check (status in ('Requested', 'Confirmed', 'Completed', 'Cancelled'))
);

-- 5. Notifications
create table if not exists public.notifications (
  id uuid primary key default gen_random_uuid(),
  recipient_id uuid not null references auth.users(id) on delete cascade,
  village_id uuid not null references public.villages(id) on delete cascade,
  event_type text not null,
  message text not null,
  read_status boolean not null default false,
  timestamp timestamptz not null default now()
);

-- Enable Row Level Security (RLS)
alter table public.profiles enable row level security;
alter table public.villages enable row level security;
alter table public.village_requests enable row level security;
alter table public.village_settings enable row level security;
alter table public.bus_routes enable row level security;
alter table public.workers enable row level security;
alter table public.announcements enable row level security;
alter table public.job_vacancies enable row level security;
alter table public.blood_donors enable row level security;
alter table public.shop_categories enable row level security;
alter table public.shops enable row level security;
alter table public.hotel enable row level security;
alter table public.chicken_stall enable row level security;
alter table public.grocery_store enable row level security;
alter table public.medical_shop enable row level security;
alter table public.community_issues enable row level security;
alter table public.blood_requests enable row level security;
alter table public.job_applications enable row level security;
alter table public.service_bookings enable row level security;
alter table public.notifications enable row level security;

-- Core RLS Policies
create policy "Profiles readable by owner or admins" on public.profiles
  for select using (id = auth.uid() or current_user_role() in ('platform_admin', 'village_admin'));
create policy "Profiles updatable by owner or platform admin" on public.profiles
  for update using (id = auth.uid() or current_user_role() = 'platform_admin');

create policy "Villages publicly readable" on public.villages for select using (true);
create policy "Platform admin creates villages" on public.villages
  for insert with check (current_user_role() = 'platform_admin');

create policy "Anyone can request a village" on public.village_requests
  for insert with check (true);
create policy "Platform admin reviews village requests" on public.village_requests
  for all using (current_user_role() = 'platform_admin');

create policy "Published village settings readable or by village admin" on public.village_settings
  for select using (
    is_published = true
    or current_user_role() = 'platform_admin'
    or (current_user_role() = 'village_admin' and village_id = current_user_village_id())
  );
create policy "Village admin manages own settings" on public.village_settings
  for all using (
    current_user_role() = 'platform_admin'
    or (current_user_role() = 'village_admin' and village_id = current_user_village_id())
  );

create policy "Shop categories readable publicly" on public.shop_categories for select using (true);
create policy "Platform admin manages shop categories" on public.shop_categories
  for all using (current_user_role() = 'platform_admin');

create policy "Shops public/admin read" on public.shops
  for select using (status = 'approved' or current_user_role() = 'platform_admin' or (current_user_role() = 'village_admin' and village_id = current_user_village_id()));
create policy "Shops admin write" on public.shops
  for all using (current_user_role() = 'platform_admin' or (current_user_role() = 'village_admin' and village_id = current_user_village_id()));

create policy "Bus routes public/admin read" on public.bus_routes
  for select using (status = 'approved' or current_user_role() = 'platform_admin' or (current_user_role() = 'village_admin' and village_id = current_user_village_id()));
create policy "Bus routes admin write" on public.bus_routes
  for all using (current_user_role() = 'platform_admin' or (current_user_role() = 'village_admin' and village_id = current_user_village_id()));

create policy "Workers public/admin read" on public.workers
  for select using (publication_status = 'approved' or current_user_role() = 'platform_admin' or (current_user_role() = 'village_admin' and village_id = current_user_village_id()));
create policy "Workers admin write" on public.workers
  for all using (current_user_role() = 'platform_admin' or (current_user_role() = 'village_admin' and village_id = current_user_village_id()));

create policy "Announcements public/admin read" on public.announcements
  for select using (status = 'approved' or current_user_role() = 'platform_admin' or (current_user_role() = 'village_admin' and village_id = current_user_village_id()));
create policy "Announcements admin write" on public.announcements
  for all using (current_user_role() = 'platform_admin' or (current_user_role() = 'village_admin' and village_id = current_user_village_id()));

create policy "Job vacancies public/admin read" on public.job_vacancies
  for select using (status = 'approved' or current_user_role() = 'platform_admin' or (current_user_role() = 'village_admin' and village_id = current_user_village_id()));
create policy "Job vacancies admin write" on public.job_vacancies
  for all using (current_user_role() = 'platform_admin' or (current_user_role() = 'village_admin' and village_id = current_user_village_id()));

create policy "Blood donors consent read" on public.blood_donors
  for select using ((status = 'approved' and consent_settings = true) or user_id = auth.uid() or current_user_role() = 'platform_admin' or (current_user_role() = 'village_admin' and village_id = current_user_village_id()));
create policy "Blood donors write" on public.blood_donors
  for all using (user_id = auth.uid() or current_user_role() = 'platform_admin' or (current_user_role() = 'village_admin' and village_id = current_user_village_id()));

create policy "Issues owner or village admin" on public.community_issues
  for select using (resident_id = auth.uid() or current_user_role() = 'platform_admin' or (current_user_role() = 'village_admin' and village_id = current_user_village_id()));
create policy "Issues resident insert" on public.community_issues
  for insert with check (resident_id = auth.uid());
create policy "Issues admin update" on public.community_issues
  for update using (current_user_role() = 'platform_admin' or (current_user_role() = 'village_admin' and village_id = current_user_village_id()));

create policy "Blood requests owner, donors, or admins" on public.blood_requests
  for select using (requester_id = auth.uid() or current_user_role() = 'platform_admin' or (current_user_role() = 'village_admin' and village_id = current_user_village_id()));
create policy "Blood requests insert" on public.blood_requests
  for insert with check (requester_id = auth.uid());
create policy "Blood requests admin update" on public.blood_requests
  for update using (current_user_role() = 'platform_admin' or (current_user_role() = 'village_admin' and village_id = current_user_village_id()));

create policy "Job applications owner or village admin" on public.job_applications
  for select using (applicant_id = auth.uid() or current_user_role() = 'platform_admin' or (current_user_role() = 'village_admin' and village_id = current_user_village_id()));
create policy "Job applications insert" on public.job_applications
  for insert with check (applicant_id = auth.uid());
create policy "Job applications admin update" on public.job_applications
  for update using (current_user_role() = 'platform_admin' or (current_user_role() = 'village_admin' and village_id = current_user_village_id()));

create policy "Bookings owner, provider, or village admin" on public.service_bookings
  for select using (resident_id = auth.uid() or current_user_role() in ('platform_admin', 'service_provider') or (current_user_role() = 'village_admin' and village_id = current_user_village_id()));
create policy "Bookings resident insert" on public.service_bookings
  for insert with check (resident_id = auth.uid());
create policy "Bookings provider/admin update" on public.service_bookings
  for update using (current_user_role() in ('platform_admin', 'service_provider') or (current_user_role() = 'village_admin' and village_id = current_user_village_id()));

create policy "Notifications recipient access" on public.notifications
  for all using (recipient_id = auth.uid() or current_user_role() = 'platform_admin');

insert into storage.buckets (id, name, public)
values ('village-logos', 'village-logos', true)
on conflict (id) do nothing;
`;
