-- the auth trigger only covers new accounts; this covers people added after their account already exists
create function public.people_link_existing_user() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  if new.user_id is null and new.access <> 'ohne_zugang' then
    select u.id into new.user_id
    from auth.users u
    where lower(u.email) = lower(trim(new.email::text))
      and not exists (select 1 from public.people p where p.user_id = u.id)
    limit 1;
  end if;
  return new;
end;
$$;

revoke execute on function public.people_link_existing_user() from public, anon, authenticated;

create trigger people_link_existing_user
before insert or update of email, access on public.people
for each row execute function public.people_link_existing_user();
