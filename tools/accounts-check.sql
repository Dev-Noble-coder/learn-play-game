-- Checks the rules in accounts.sql with two pretend families. It always ends with an error on purpose, so nothing it adds is kept.
do $$
declare a uuid := gen_random_uuid(); b uuid := gen_random_uuid(); r text := ''; n int;
begin
  insert into auth.users (id, email, aud, role) values (a, 'a@example.test', 'authenticated', 'authenticated'), (b, 'b@example.test', 'authenticated', 'authenticated');
  perform set_config('request.jwt.claims', json_build_object('sub', a, 'role', 'authenticated')::text, true); perform set_config('role', 'authenticated', true);
  insert into public.saves (user_id, data) values (a, '{"beads":1}');
  insert into public.saves (user_id, data) values (a, '{"beads":2}') on conflict (user_id) do update set data = excluded.data;
  select (data->>'beads')::int into n from public.saves; r := r || case when n = 2 then 'ok saves again, ' else 'BAD saves again, ' end;
  begin insert into public.saves (user_id, data) values (b, '{}'); r := r || 'BAD add for others, '; exception when insufficient_privilege then r := r || 'ok add for others refused, '; end;
  begin update public.saves set user_id = b; r := r || 'BAD give away, '; exception when insufficient_privilege then r := r || 'ok give away refused, '; end;
  begin update public.saves set data = jsonb_build_object('x', repeat('x', 200001)); r := r || 'BAD huge, '; exception when check_violation then r := r || 'ok huge refused, '; end;
  perform set_config('request.jwt.claims', json_build_object('sub', b, 'role', 'authenticated')::text, true);
  select count(*) into n from public.saves; r := r || case when n = 0 then 'ok cannot read others, ' else 'BAD reads others, ' end;
  update public.saves set data = '{}'; get diagnostics n = row_count; r := r || case when n = 0 then 'ok cannot change others, ' else 'BAD changes others, ' end;
  delete from public.saves; get diagnostics n = row_count; r := r || case when n = 0 then 'ok cannot delete others, ' else 'BAD deletes others, ' end;
  insert into public.saves (user_id, data) values (b, '{}'); perform public.delete_my_account();
  perform set_config('role', 'anon', true); perform set_config('request.jwt.claims', '{"role":"anon"}', true);
  begin select count(*) into n from public.saves; r := r || 'BAD strangers read, '; exception when insufficient_privilege then r := r || 'ok strangers cannot read, '; end;
  begin perform public.delete_my_account(); r := r || 'BAD strangers delete, '; exception when insufficient_privilege then r := r || 'ok strangers cannot delete, '; end;
  perform set_config('role', 'postgres', true);
  select count(*) into n from auth.users where id in (a, b); r := r || case when n = 1 then 'ok only own account deleted, ' else 'BAD accounts left ' || n || ', ' end;
  select count(*) into n from public.saves where user_id in (a, b); r := r || case when n = 1 then 'ok its save went too' else 'BAD saves left ' || n end;
  raise exception 'CHECK (nothing kept): %', r;
end $$;
