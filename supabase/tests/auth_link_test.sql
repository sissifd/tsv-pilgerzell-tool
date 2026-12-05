begin;
create extension if not exists pgtap with schema extensions;
select plan(7);

insert into public.people (full_name, email, access) values ('Ohne Zugang mit Mail', 'ohne@example.test', 'ohne_zugang');

insert into auth.users (id, email) values ('00000000-0000-0000-0000-000000000011', 'Vorstand@Example.test');
select is((select user_id from public.people where email = 'vorstand@example.test'), '00000000-0000-0000-0000-000000000011'::uuid, 'Anmeldung verknüpft die Person unabhängig von der Schreibweise');

select lives_ok($$ insert into auth.users (id, email) values ('00000000-0000-0000-0000-000000000012', 'unbekannt@example.test') $$, 'Unbekannte Adresse führt zu keinem Fehler');
select is((select count(*)::int from public.people where user_id is not null), 1, 'Unbekannte Adresse verändert keine Person');

insert into auth.users (id, email) values ('00000000-0000-0000-0000-000000000013', 'ohne@example.test');
select is((select user_id from public.people where email = 'ohne@example.test'), null::uuid, 'Person ohne Zugang wird nicht verknüpft');

insert into auth.users (id, email) values ('00000000-0000-0000-0000-000000000014', 'vorstand@example.test ');
select is((select user_id from public.people where email = 'vorstand@example.test'), '00000000-0000-0000-0000-000000000011'::uuid, 'Bestehende Verknüpfung wird nicht überschrieben');

set local role anon;
set local request.jwt.claims = '{"role":"anon"}';
select is(public.ping(), true, 'anon darf ping aufrufen');
select throws_ok('select * from public.people', '42501', null, 'anon liest keine Personen');

select * from finish();
rollback;
