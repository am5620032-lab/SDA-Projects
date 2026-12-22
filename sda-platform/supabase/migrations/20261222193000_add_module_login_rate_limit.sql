create table if not exists public.module_login_attempts (
  identifier_hash text primary key check (identifier_hash ~ '^[0-9a-f]{64}$'),
  failed_attempts integer not null default 0 check (failed_attempts >= 0),
  window_started_at timestamptz not null default now(),
  last_attempt_at timestamptz,
  blocked_until timestamptz,
  updated_at timestamptz not null default now()
);

create index if not exists idx_module_login_attempts_updated_at
  on public.module_login_attempts(updated_at);

alter table public.module_login_attempts enable row level security;
revoke all on table public.module_login_attempts from public, anon, authenticated;
grant all on table public.module_login_attempts to service_role;

create or replace function public.consume_module_login_attempt(
  p_identifier_hash text,
  p_success boolean
)
returns table(allowed boolean, retry_after_seconds integer)
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  current_attempts integer;
  current_window_started_at timestamptz;
  current_last_attempt_at timestamptz;
  current_blocked_until timestamptz;
  cooldown_seconds integer;
  retry_seconds integer;
begin
  if p_identifier_hash !~ '^[0-9a-f]{64}$' then
    raise exception 'Invalid login rate-limit identifier';
  end if;

  if random() < 0.01 then
    delete from public.module_login_attempts
    where updated_at < now() - interval '1 day';
  end if;

  if p_success then
    delete from public.module_login_attempts
    where identifier_hash = p_identifier_hash;
    return query select true, 0;
    return;
  end if;

  insert into public.module_login_attempts (identifier_hash)
  values (p_identifier_hash)
  on conflict (identifier_hash) do nothing;

  select failed_attempts, window_started_at, last_attempt_at, blocked_until
  into current_attempts, current_window_started_at, current_last_attempt_at, current_blocked_until
  from public.module_login_attempts
  where identifier_hash = p_identifier_hash
  for update;

  if current_blocked_until is not null and current_blocked_until > now() then
    return query select false, greatest(1, ceil(extract(epoch from current_blocked_until - now()))::integer);
    return;
  end if;

  if current_window_started_at <= now() - interval '15 minutes'
    or (current_blocked_until is not null and current_blocked_until <= now()) then
    update public.module_login_attempts
    set failed_attempts = 0,
        window_started_at = now(),
        last_attempt_at = null,
        blocked_until = null,
        updated_at = now()
    where identifier_hash = p_identifier_hash;
    current_attempts := 0;
    current_last_attempt_at := null;
  end if;

  if current_attempts >= 5 then
    update public.module_login_attempts
    set blocked_until = now() + interval '15 minutes',
        updated_at = now()
    where identifier_hash = p_identifier_hash;
    return query select false, 900;
    return;
  end if;

  if current_last_attempt_at is not null then
    cooldown_seconds := least(30, power(2, greatest(current_attempts - 1, 0))::integer);
    retry_seconds := ceil(extract(epoch from (
      current_last_attempt_at + make_interval(secs => cooldown_seconds) - now()
    )))::integer;
    if retry_seconds > 0 then
      return query select false, retry_seconds;
      return;
    end if;
  end if;

  update public.module_login_attempts
  set failed_attempts = current_attempts + 1,
      last_attempt_at = now(),
      updated_at = now()
  where identifier_hash = p_identifier_hash;

  return query select true, 0;
end;
$$;

revoke all on function public.consume_module_login_attempt(text, boolean) from public, anon, authenticated;
grant execute on function public.consume_module_login_attempt(text, boolean) to service_role;
