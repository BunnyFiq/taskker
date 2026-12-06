-- Table
create table public.tasks (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  title text not null,
  completed boolean not null default false,
  created_at timestamptz not null default now()
);

create index tasks_user_id_idx on public.tasks (user_id);

-- Ensures DELETE events include full row data for Realtime filtering
alter table public.tasks replica identity full;

-- Grants (outer gate)
grant usage on schema public to authenticated, service_role;
grant select on public.tasks to authenticated;
grant select, insert, update, delete on public.tasks to service_role;

-- RLS policy (inner gate): a user may only read their own tasks.
create policy "Users can read own tasks"
  on public.tasks for select
  to authenticated
  using (auth.uid() = user_id);