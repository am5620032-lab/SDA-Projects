create table if not exists public.employees (
  id uuid primary key default gen_random_uuid(),
  full_name text not null,
  national_id text,
  employee_number text,
  work_start_date date,
  birth_date date,
  birth_place text,
  nationality text,
  social_status text,
  gender text,
  qualification text,
  major text,
  university text,
  hire_date date,
  job_title text,
  department text,
  grade text,
  category text,
  rank text,
  last_promotion_date date,
  basic_salary numeric(12, 2) not null default 0,
  variable_salary numeric(12, 2) not null default 0,
  phone text,
  email text,
  address text,
  employment_status text not null default 'on_duty',
  delegation_entity text,
  branch text not null default 'الإدارة الرئيسيه / طرابلس',
  department_id uuid,
  direct_manager_id uuid,
  job_type text not null default 'دائم',
  notes text,
  photo_url text,
  delegation_start_date date,
  delegation_end_date date,
  created_at timestamptz not null default now()
);

create table if not exists public.promotions (
  id uuid primary key default gen_random_uuid(),
  employee_id uuid not null references public.employees(id) on delete cascade,
  old_grade text,
  new_grade text not null,
  promotion_date date not null,
  notes text,
  created_at timestamptz not null default now()
);

create table if not exists public.custody (
  id uuid primary key default gen_random_uuid(),
  employee_id uuid not null references public.employees(id) on delete cascade,
  asset_name text not null,
  description text,
  delivery_date date not null,
  return_date date,
  status text not null default 'issued' check (status in ('issued', 'returned')),
  created_at timestamptz not null default now()
);

create index if not exists idx_promotions_employee_id on public.promotions(employee_id);
create index if not exists idx_custody_employee_id on public.custody(employee_id);
create index if not exists idx_custody_status on public.custody(status);