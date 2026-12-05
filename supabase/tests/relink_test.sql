begin;
create extension if not exists pgtap with schema extensions;
select plan(5);

insert into auth.users (id, email) values
  ('00000000-0000-0000-0000-000000000021', 'vorstand@example.test'),
  ('00000000-0000-0000-0000-000000000022', 'wieder@example.test'),
  ('00000000-0000-0000-0000-000000000023', 'spaeter@example.test');

set local role authenticated;
set local request.jwt.claims = '{"sub":"00000000-0000-0000-0000-000000000021","role":"authenticated"}';

insert into public.people (full_name, email, access) values ('Wieder da', ' Wieder@Example.test ', 'aufgaben');
select is((select user_id from public.people where full_name = 'Wieder da'), '00000000-0000-0000-0000-000000000022'::uuid, 'Neu angelegte Person bekommt das vorhandene Konto');

insert into public.people (full_name, email, access) values ('Erst ohne', 'spaeter@example.test', 'ohne_zugang');
select is((select user_id from public.people where full_name = 'Erst ohne'), null::uuid, 'Ohne Zugang wird nicht verknüpft');

update public.people set access = 'mitwirkende' where full_name = 'Erst ohne';
select is((select user_id from public.people where full_name = 'Erst ohne'), '00000000-0000-0000-0000-000000000023'::uuid, 'Mit neuem Zugang wird das vorhandene Konto verknüpft');

insert into public.people (full_name, email, access) values ('Noch nie da', 'neu@example.test', 'aufgaben');
select is((select user_id from public.people where full_name = 'Noch nie da'), null::uuid, 'Ohne Konto bleibt die Person unverknüpft');

delete from public.people where full_name = 'Wieder da';
insert into public.people (full_name, email, access) values ('Wieder da', 'wieder@example.test', 'aufgaben');
select is((select user_id from public.people where full_name = 'Wieder da'), '00000000-0000-0000-0000-000000000022'::uuid, 'Nach Entfernen und neuem Anlegen wird wieder verknüpft');

select * from finish();
rollback;
