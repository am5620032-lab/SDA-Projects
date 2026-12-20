-- Removes only the deterministic records inserted by demo_projects.sql.
begin;

delete from public.field_visits
where id in (
  'd3000000-0000-4000-8000-000000000021',
  'd3000000-0000-4000-8000-000000000022'
);

delete from public.investment_opportunities
where id in (
  'd3000000-0000-4000-8000-000000000011',
  'd3000000-0000-4000-8000-000000000012'
);

delete from public.development_projects
where id in (
  'd3000000-0000-4000-8000-000000000001',
  'd3000000-0000-4000-8000-000000000002',
  'd3000000-0000-4000-8000-000000000003'
);

commit;
