create table if not exists public.project_change_logs (
  id uuid primary key default gen_random_uuid(),
  project_id uuid not null references public.development_projects(id) on delete cascade,
  actor_id uuid references auth.users(id) on delete set null,
  actor_name text,
  action text not null check (action in ('إضافة', 'تحديث')),
  changed_fields jsonb not null default '{}'::jsonb
    check (jsonb_typeof(changed_fields) = 'object'),
  created_at timestamptz not null default now()
);

create index if not exists project_change_logs_project_created_idx
  on public.project_change_logs (project_id, created_at desc);

alter table public.project_change_logs enable row level security;

grant select, insert on public.project_change_logs to service_role;
