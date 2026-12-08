-- Tables
create table categories (
  id bigint generated always as identity primary key,
  name text not null
);

create table tasks (
  id bigint generated always as identity primary key,
  title text not null,
  description text,
  completed boolean default false,
  category_id bigint references categories(id)
);

-- Row Level Security
alter table categories enable row level security;
alter table tasks enable row level security;

create policy "Public read categories" on categories for select using (true);
create policy "Public insert categories" on categories for insert with check (true);

create policy "Public read tasks" on tasks for select using (true);
create policy "Public insert tasks" on tasks for insert with check (true);
create policy "Public update tasks" on tasks for update using (true) with check (true);
create policy "Public delete tasks" on tasks for delete using (true);

-- Demo data
insert into categories (name) values ('University'), ('Work'), ('Personal');

insert into tasks (title, description, completed, category_id) values
  ('Finish Supabase assignment', 'Team Project IT', false, 1),
  ('Prepare presentation', 'Slides for Friday', false, 2),
  ('Buy groceries', null, true, 3);

  grant usage on schema public to anon;
grant select, insert on public.categories to anon;
grant select, insert, update, delete on public.tasks to anon;
grant usage, select on all sequences in schema public to anon;