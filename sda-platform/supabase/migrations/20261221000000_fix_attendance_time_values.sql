alter table public.attendance
  add column if not exists attendance_date date;

do $$
declare
  check_in_type text;
  check_out_type text;
  created_at_type text;
  has_created_at boolean;
begin
  select data_type into check_in_type
  from information_schema.columns
  where table_schema = 'public'
    and table_name = 'attendance'
    and column_name = 'check_in';

  select data_type into check_out_type
  from information_schema.columns
  where table_schema = 'public'
    and table_name = 'attendance'
    and column_name = 'check_out';

  select exists (
    select 1
    from information_schema.columns
    where table_schema = 'public'
      and table_name = 'attendance'
      and column_name = 'created_at'
  ) into has_created_at;

  select data_type into created_at_type
  from information_schema.columns
  where table_schema = 'public'
    and table_name = 'attendance'
    and column_name = 'created_at';

  if check_in_type = 'timestamp with time zone' then
    update public.attendance
    set attendance_date = (check_in at time zone 'Africa/Tripoli')::date
    where attendance_date is null;
  elsif check_in_type = 'timestamp without time zone' then
    update public.attendance
    set attendance_date = ((check_in at time zone 'UTC') at time zone 'Africa/Tripoli')::date
    where attendance_date is null;
  elsif has_created_at then
    if created_at_type = 'timestamp with time zone' then
      update public.attendance
      set attendance_date = (created_at at time zone 'Africa/Tripoli')::date
      where attendance_date is null;
    elsif created_at_type = 'timestamp without time zone' then
      update public.attendance
      set attendance_date = ((created_at at time zone 'UTC') at time zone 'Africa/Tripoli')::date
      where attendance_date is null;
    else
      update public.attendance
      set attendance_date = created_at::date
      where attendance_date is null;
    end if;
  else
    raise exception 'Cannot backfill attendance_date: attendance.check_in is time-only and created_at is unavailable.';
  end if;

  if check_in_type = 'timestamp with time zone' then
    alter table public.attendance
      alter column check_in drop default;
    alter table public.attendance
      alter column check_in type time without time zone
      using (check_in at time zone 'Africa/Tripoli')::time;
  elsif check_in_type = 'timestamp without time zone' then
    alter table public.attendance
      alter column check_in drop default;
    alter table public.attendance
      alter column check_in type time without time zone
      using ((check_in at time zone 'UTC') at time zone 'Africa/Tripoli')::time;
  end if;

  if check_out_type = 'timestamp with time zone' then
    alter table public.attendance
      alter column check_out drop default;
    alter table public.attendance
      alter column check_out type time without time zone
      using (check_out at time zone 'Africa/Tripoli')::time;
  elsif check_out_type = 'timestamp without time zone' then
    alter table public.attendance
      alter column check_out drop default;
    alter table public.attendance
      alter column check_out type time without time zone
      using ((check_out at time zone 'UTC') at time zone 'Africa/Tripoli')::time;
  end if;
end;
$$;

alter table public.attendance
  alter column attendance_date set default current_date,
  alter column attendance_date set not null;

create index if not exists attendance_date_employee_idx
  on public.attendance (attendance_date desc, employee_id);
