-- "Tell us how to improve the game". Run once in the SQL editor of the Supabase project.
-- Anybody who plays may send a message, but nobody can read them through the game. Read them in the Table Editor, in the table "feedback".
create table public.feedback (
  id bigint generated always as identity primary key,
  sent_at timestamptz not null default now(),
  face text check (face in ('love', 'okay', 'no')),
  about text check (about in ('idea', 'broken', 'hard', 'easy', 'sound', 'other')),
  words text not null default '' check (char_length(words) <= 500),
  constraint not_empty check (face is not null or about is not null or words <> '')
);
create index feedback_sent_at on public.feedback (sent_at);
alter table public.feedback enable row level security;
revoke all on public.feedback from anon, authenticated;

-- The only way in. It stops taking messages for a while when somebody sends far too many.
create function public.send_feedback(p_face text, p_about text, p_words text) returns void language plpgsql security definer set search_path = '' as $$
begin
  if (select count(*) from public.feedback where sent_at > now() - interval '1 hour') >= 100 or (select count(*) from public.feedback) >= 20000 then
    raise sqlstate 'PT429' using message = 'Too many messages';
  end if;
  insert into public.feedback (face, about, words) values (p_face, p_about, btrim(coalesce(p_words, '')));
end $$;
revoke execute on function public.send_feedback(text, text, text) from public;
grant execute on function public.send_feedback(text, text, text) to anon, authenticated;
