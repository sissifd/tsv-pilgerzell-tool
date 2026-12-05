create function public.link_person_to_user() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  -- with an empty search_path the citext operator must be named, a plain = would compare case-sensitively
  update public.people
  set user_id = new.id
  where email operator(extensions.=) trim(new.email)::extensions.citext
    and user_id is null
    and access <> 'ohne_zugang';
  return new;
end;
$$;

revoke execute on function public.link_person_to_user() from public, anon, authenticated;

create trigger on_auth_user_created
after insert on auth.users
for each row execute function public.link_person_to_user();

create function public.ping() returns boolean
language sql stable security invoker set search_path = '' as $$
  select true
$$;

revoke execute on function public.ping() from public;
grant execute on function public.ping() to anon, authenticated, service_role;
