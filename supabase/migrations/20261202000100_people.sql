create extension if not exists citext with schema extensions;

create type public.access_level as enum ('vorstand', 'mitwirkende', 'aufgaben', 'ohne_zugang');

create table public.people (
  id uuid primary key default gen_random_uuid(),
  user_id uuid unique references auth.users (id) on delete set null,
  full_name text not null check (length(trim(full_name)) between 1 and 120),
  email extensions.citext unique,
  access public.access_level not null,
  created_at timestamptz not null default now(),
  created_by uuid references public.people (id),
  constraint people_access_needs_email check (access = 'ohne_zugang' or email is not null)
);

create function public.people_normalize() returns trigger
language plpgsql set search_path = '' as $$
begin
  new.email := nullif(trim(new.email::text), '');
  return new;
end;
$$;

create trigger people_normalize
before insert or update on public.people
for each row execute function public.people_normalize();

create function public.current_person_id() returns uuid
language sql stable security definer set search_path = '' as $$
  select id from public.people where user_id = auth.uid()
$$;

create function public.is_vorstand() returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.people where user_id = auth.uid() and access = 'vorstand')
$$;

create function public.people_keep_one_vorstand() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  if tg_op = 'UPDATE' and new.access = 'vorstand' then
    return new;
  end if;

  -- serialises concurrent demotions, otherwise two could each see the other as remaining
  perform pg_advisory_xact_lock(hashtext('public.people_keep_one_vorstand'));

  if not exists (select 1 from public.people where access = 'vorstand' and id <> old.id) then
    raise exception 'Mindestens eine Person muss im Vorstand bleiben.' using errcode = 'P0001';
  end if;

  if tg_op = 'DELETE' then
    return old;
  end if;
  return new;
end;
$$;

create trigger people_keep_one_vorstand
before update or delete on public.people
for each row when (old.access = 'vorstand')
execute function public.people_keep_one_vorstand();

alter table public.people enable row level security;

revoke all on public.people from anon, authenticated;
grant select, insert, update, delete on public.people to authenticated;
grant all on public.people to service_role;

revoke execute on function public.current_person_id(), public.is_vorstand() from public, anon;
grant execute on function public.current_person_id(), public.is_vorstand() to authenticated, service_role;

create policy people_select on public.people for select to authenticated
using ((select public.is_vorstand()) or user_id = (select auth.uid()));

create policy people_insert on public.people for insert to authenticated
with check ((select public.is_vorstand()));

create policy people_update on public.people for update to authenticated
using ((select public.is_vorstand()))
with check ((select public.is_vorstand()));

create policy people_delete on public.people for delete to authenticated
using ((select public.is_vorstand()));
