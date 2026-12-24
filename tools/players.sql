-- The list of players, for the owner of the project only. Run once in the SQL editor. Read it in the Table Editor, under "players".
-- It lives in its own schema, which the game's web address does not serve, so no visitor can open it.
create schema owner_only;
revoke all on schema owner_only from public, anon, authenticated;
create view owner_only.players as
select u.email as grown_up, s.data ->> 'name' as child, u.created_at as joined, u.email_confirmed_at is not null as confirmed,
  s.updated_at as last_played, coalesce(s.data ->> 'beads', '0') as beads,
  case when jsonb_typeof(s.data -> 'words') = 'array' then jsonb_array_length(s.data -> 'words') else 0 end as words_learned
from auth.users u left join public.saves s on s.user_id = u.id order by coalesce(s.updated_at, u.created_at) desc;
revoke all on owner_only.players from public, anon, authenticated;
