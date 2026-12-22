alter table public.archive_documents
  add column if not exists document_summary text,
  add column if not exists project_id uuid,
  add column if not exists field_visit_id uuid;

do $$
begin
  if not exists (
    select 1 from pg_constraint
    where conrelid = 'public.archive_documents'::regclass
      and conname = 'archive_documents_project_id_fkey'
  ) then
    alter table public.archive_documents
      add constraint archive_documents_project_id_fkey
      foreign key (project_id) references public.development_projects(id) on delete set null;
  end if;

  if not exists (
    select 1 from pg_constraint
    where conrelid = 'public.archive_documents'::regclass
      and conname = 'archive_documents_field_visit_id_fkey'
  ) then
    alter table public.archive_documents
      add constraint archive_documents_field_visit_id_fkey
      foreign key (field_visit_id) references public.field_visits(id) on delete set null;
  end if;

  if not exists (
    select 1 from pg_constraint
    where conrelid = 'public.archive_documents'::regclass
      and conname = 'archive_documents_single_project_or_visit_check'
  ) then
    alter table public.archive_documents
      add constraint archive_documents_single_project_or_visit_check
      check (project_id is null or field_visit_id is null);
  end if;
end;
$$;

alter table public.audit_logs
  drop constraint if exists audit_logs_action_check;

alter table public.audit_logs
  add constraint audit_logs_action_check
  check (action in ('add', 'update', 'delete', 'download'));

notify pgrst, 'reload schema';
