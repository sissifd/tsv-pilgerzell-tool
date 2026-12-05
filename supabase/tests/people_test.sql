begin;
create extension if not exists pgtap with schema extensions;
select plan(18);

insert into auth.users (id, email) values
  ('00000000-0000-0000-0000-000000000001', 'vorstand@example.test'),
  ('00000000-0000-0000-0000-000000000002', 'platzwart@example.test');
update public.people set user_id = '00000000-0000-0000-0000-000000000001' where email = 'vorstand@example.test';
update public.people set user_id = '00000000-0000-0000-0000-000000000002' where email = 'platzwart@example.test';

set local role authenticated;
set local request.jwt.claims = '{"sub":"00000000-0000-0000-0000-000000000002","role":"authenticated"}';

select results_eq('select email::text from public.people', array['platzwart@example.test'], 'Aufgaben-Zugang sieht nur die eigene Zeile');
select throws_ok($$ insert into public.people (full_name, access) values ('Neu', 'ohne_zugang') $$, '42501', null, 'Aufgaben-Zugang darf niemanden anlegen');
select is_empty($$ update public.people set access = 'vorstand' returning 1 $$, 'Aufgaben-Zugang kann sich nicht hochstufen');
select is_empty($$ delete from public.people returning 1 $$, 'Aufgaben-Zugang darf nichts löschen');
select is(public.is_vorstand(), false, 'Aufgaben-Zugang ist nicht im Vorstand');

set local role anon;
set local request.jwt.claims = '{"role":"anon"}';
select throws_ok('select * from public.people', '42501', null, 'anon hat keinen Zugriff');

set local role authenticated;
set local request.jwt.claims = '{"sub":"00000000-0000-0000-0000-000000000001","role":"authenticated"}';

select results_eq('select count(*)::int from public.people', array[3], 'Vorstand sieht alle Personen');
select is(public.current_person_id(), (select id from public.people where email = 'vorstand@example.test'), 'current_person_id liefert die eigene Person');
select throws_ok($$ insert into public.people (full_name, access) values ('Ohne Mail', 'mitwirkende') $$, '23514', null, 'Zugang braucht eine E-Mail');
select throws_ok($$ insert into public.people (full_name, email, access) values ('Leer', '   ', 'aufgaben') $$, '23514', null, 'Leerzeichen sind keine E-Mail');
select lives_ok($$ insert into public.people (full_name, access) values ('Helfer', 'ohne_zugang') $$, 'Person ohne Zugang braucht keine E-Mail');
select lives_ok($$ insert into public.people (full_name, email, access) values ('Max Muster', ' Max.Muster@Verein.DE ', 'mitwirkende') $$, 'Vorstand legt Personen an');
select is((select email::text from public.people where full_name = 'Max Muster'), 'Max.Muster@Verein.DE', 'E-Mail wird ohne Leerzeichen gespeichert');
select throws_ok($$ insert into public.people (full_name, email, access) values ('Max Zwei', 'max.muster@verein.de', 'mitwirkende') $$, '23505', null, 'E-Mail ist unabhängig von der Schreibweise eindeutig');
select throws_ok($$ update public.people set access = 'mitwirkende' where email = 'vorstand@example.test' $$, 'P0001', 'Mindestens eine Person muss im Vorstand bleiben.', 'Letzter Vorstand kann nicht herabgestuft werden');
select throws_ok($$ delete from public.people where email = 'vorstand@example.test' $$, 'P0001', 'Mindestens eine Person muss im Vorstand bleiben.', 'Letzter Vorstand kann nicht gelöscht werden');
insert into public.people (full_name, email, access) values ('Zweiter Vorstand', 'zwei@example.test', 'vorstand');
select throws_ok($$ delete from public.people where access = 'vorstand' $$, 'P0001', 'Mindestens eine Person muss im Vorstand bleiben.', 'Nicht alle Vorstände auf einmal löschbar');
select lives_ok($$ update public.people set access = 'mitwirkende' where email = 'vorstand@example.test' $$, 'Mit zweitem Vorstand ist der Wechsel möglich');

select * from finish();
rollback;
