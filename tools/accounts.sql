-- Accounts for Learn and Play. Run once in the SQL editor of the Supabase project.
-- One row per account. Nobody can read or change a row that is not their own.
create table public.saves (
  user_id uuid primary key references auth.users (id) on delete cascade,
  data jsonb not null,
  updated_at timestamptz not null default now(),
  constraint saves_small check (octet_length(data::text) < 200000)
);
alter table public.saves enable row level security;
revoke all on public.saves from anon, authenticated;
grant select, insert, update, delete on public.saves to authenticated;
create policy "read own save" on public.saves for select to authenticated using ((select auth.uid()) = user_id);
create policy "add own save" on public.saves for insert to authenticated with check ((select auth.uid()) = user_id);
create policy "change own save" on public.saves for update to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
create policy "delete own save" on public.saves for delete to authenticated using ((select auth.uid()) = user_id);

-- Lets a logged-in grown-up delete their own account, and nothing else. Their saved game goes with it.
create function public.delete_my_account() returns void language sql security definer set search_path = '' as $$
  delete from auth.users where id = (select auth.uid());
$$;
revoke execute on function public.delete_my_account() from public, anon;
grant execute on function public.delete_my_account() to authenticated;
